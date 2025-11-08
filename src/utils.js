// src/utils.js
import { Chess } from "chess.js";

export function formatHistory(history) {
  const lines = [];
  for (let i = 0; i < history.length; i += 2) {
    const white = history[i]?.san || "";
    const black = history[i + 1]?.san || "";
    lines.push(`${white} ${black}`.trim());
  }
  return lines;
}

/**
 * Rolls 3 random piece categories
 * Ensures at least one of the categories has legal moves
 *
 * @param {Array} pieceTypes - array of all piece types ['p','n','b','r','q','k']
 * @param {Function} hasLegalMove 
 * @returns {Array} 
 */
export function rollDiceCategories(pieceTypes, hasLegalMove) {
  const shuffled = [...pieceTypes].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 3);

  const legalExists = selected.some((type) => hasLegalMove(type));
  if (!legalExists) {
    return rollDiceCategories(pieceTypes, hasLegalMove);
  }

  return selected;
}

/**
 * Get all pieces of allowed categories that can move
 *
 * @param {Chess} game - chess.js game instance
 * @param {Array} categories - allowed piece types ['p','n','b','r','q','k']
 * @returns {Array} array of squares where pieces can legally move
 */
export function getAllowedPieces(game, categories) {
  const turn = game.turn();
  const board = game.board();
  const allowedSquares = [];

  board.forEach((row, rank) => {
    row.forEach((square, file) => {
      if (
        square &&
        square.color === turn &&
        categories.includes(square.type) &&
        game.moves({ square: getSquareNotation(file, rank) }).length > 0
      ) {
        allowedSquares.push(getSquareNotation(file, rank));
      }
    });
  });

  return allowedSquares;
}

/**
 * Convert file/rank indexes to algebraic notation (0-7 -> a-h / 8-1)
 */
export function getSquareNotation(file, rank) {
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];
  return files[file] + ranks[rank];
}

export function makeAIMove(
  game,
  updateHistory,
  updateStatus,
  setRender,
  setActiveCategories,
  setDiceRolled
) {
  const PIECE_TYPES = ["p", "n", "b", "r", "q", "k"];
  const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

  const activeCategories = rollDiceCategories(PIECE_TYPES, (type) => {
    const allowed = getAllowedPieces(game, [type]);
    return allowed.length > 0;
  });

  setActiveCategories(activeCategories);
  setDiceRolled(true);
  setTimeout(() => {
    const allowedSquares = getAllowedPieces(game, activeCategories);
    if (allowedSquares.length === 0) return;

    const legalMoves = game
      .moves({ verbose: true })
      .filter((m) => allowedSquares.includes(m.from));

    if (legalMoves.length === 0) return;

    // ----------------------------
    // HEURISTIC SCORING SECTION
    // ----------------------------
    let bestMove = null;
    let bestScore = -Infinity;

    for (const move of legalMoves) {
      const testGame = new Chess(game.fen());
      const result = testGame.move(move);
      let score = 0;

      // Checkmate
      if (testGame.isCheckmate()) {
        game.move(move);
        finalizeMove();
        return;
      }

      // Capture evaluation
      if (result.captured) {
        const attackerValue = PIECE_VALUES[move.piece];
        const capturedValue = PIECE_VALUES[result.captured];
        score += capturedValue - attackerValue;

        const attackers = testGame
          .moves({ verbose: true })
          .filter((m) => m.to === move.to && m.color !== move.color);
        if (attackers.length === 0) score += 3; // Safe capture bonus
      }

      // center control
      const centerSquares = ["d4", "d5", "e4", "e5"];
      if (centerSquares.includes(move.to)) score += 0.5;

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    const finalMove =
      bestMove || legalMoves[Math.floor(Math.random() * legalMoves.length)];

    game.move(finalMove);
    finalizeMove();

    function finalizeMove() {
      updateHistory([...game.history({ verbose: true })]);
      updateStatus();
      setRender((r) => r + 1);
      setActiveCategories([]);
      setDiceRolled(false);
    }

    console.log("AI move:", finalMove.san, "score:", bestScore);
  }, 2000 + Math.random() * 5000);
}
