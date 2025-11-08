// src/hooks/useChessGame.jsx
import { useState, useRef } from "react";
import { Chess } from "chess.js";
import { rollDiceCategories, getAllowedPieces, makeAIMove } from "../utils";


const PIECE_TYPES = ["p", "n", "b", "r", "q", "k"];

export function useChessGame(mode) {
  const aiMode = mode === "ai";
  const localGameRef = useRef(new Chess());
  const aiGameRef = useRef(new Chess());

  const [localState, setLocalState] = useState({
    history: [],
    status: "",
    activeCategories: [],
    diceRolled: false,
  });

  const [aiState, setAiState] = useState({
    history: [],
    status: "",
    activeCategories: [],
    diceRolled: false,
  });

  const [render, setRender] = useState(0);

  const currentGameRef = mode === "ai" ? aiGameRef : localGameRef;
  const currentState = mode === "ai" ? aiState : localState;
  const setCurrentState = mode === "ai" ? setAiState : setLocalState;

  const getStatus = (game) => {
    if (game.isCheckmate()) {
      return `Checkmate! ${game.turn() === "w" ? "Black" : "White"} wins.`;
    } else if (game.isStalemate()) {
      return "Stalemate!";
    } else if (game.isDraw()) {
      return "Draw!";
    } else {
      return "";
    }
  };

  const updateHistory = () => {
    setCurrentState((prev) => ({
      ...prev,
      history: [...currentGameRef.current.history({ verbose: true })],
    }));
  };

  const updateStatus = () => {
    setCurrentState((prev) => ({
      ...prev,
      status: getStatus(currentGameRef.current),
    }));
  };

  const rollDiceCategoriesForCurrent = () => {
    const selected = rollDiceCategories(PIECE_TYPES, (type) => {
      const allowed = getAllowedPieces(currentGameRef.current, [type]);
      return allowed.length > 0;
    });

    setCurrentState((prev) => ({
      ...prev,
      activeCategories: selected,
      diceRolled: true,
    }));

    setRender((r) => r + 1);
    return selected;
  };

  const makeMove = (move) => {
    const game = currentGameRef.current;
    const fromPiece = game.get(move.from);

    if (!fromPiece || !currentState.activeCategories.includes(fromPiece.type)) {
      return null;
    }

    const result = game.move(move);
    if (result) {
      const newHistory = [...game.history({ verbose: true })];
      const newStatus = getStatus(game);

      setCurrentState({
        ...currentState,
        history: newHistory,
        status: newStatus,
        activeCategories: [],
        diceRolled: false,
      });

      setRender((r) => r + 1);

      if (aiMode && game.turn() === "b") {
        setTimeout(() => {
          makeAIMove(
            game,
            (history) => setCurrentState((prev) => ({ ...prev, history })),
            () => setCurrentState((prev) => ({ ...prev, status: getStatus(game) })),
            setRender,
            (categories) => setCurrentState((prev) => ({ ...prev, activeCategories: categories })),
            (rolled) => setCurrentState((prev) => ({ ...prev, diceRolled: rolled }))
          );
        }, 500);
      }
    }

    return result;
  };

  // --- Undo move
  const undoMove = () => {
    currentGameRef.current.undo();
    updateHistory();
    updateStatus();
    setRender((r) => r + 1);
  };

  // --- Reset game
  const resetGame = () => {
    currentGameRef.current.reset();
    setCurrentState({
      history: [],
      status: "",
      activeCategories: [],
      diceRolled: false,
    });
    setRender((r) => r + 1);
  };

  return {
    game: currentGameRef.current,
    makeMove,
    undoMove,
    resetGame,
    status: currentState.status,
    history: currentState.history,
    activeCategories: currentState.activeCategories,
    diceRolled: currentState.diceRolled,
    rollDiceCategories: rollDiceCategoriesForCurrent,
  };
}
