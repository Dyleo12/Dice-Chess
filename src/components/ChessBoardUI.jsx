import { Chessboard } from "react-chessboard";
import { getSquareNotation } from "../utils";

export default function ChessBoardUI({ game, onDrop, status, activeCategories }) {
  const turn = game.turn(); // 'w' or 'b'
  const customSquareStyles = {};
  const board = game.board();

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece) {
        const square = getSquareNotation(file, rank);

        // Grey out opponent pieces
        if (piece.color !== turn) {
          customSquareStyles[square] = { opacity: 0.4, pointerEvents: "none" };
        }

        // Grey out own pieces not in active dice categories
        if (piece.color === turn && !activeCategories.includes(piece.type)) {
          customSquareStyles[square] = { opacity: 0.4 };
        }
      }
    }
  }

  return (
    <div style={{ textAlign: "center", marginTop: 50 }}>
      <Chessboard
        position={game.fen()}
        onPieceDrop={onDrop}
        boardWidth={480}
        customSquareStyles={customSquareStyles}
        arePiecesDraggable={true}
      />
      <div style={{ marginTop: 20, fontSize: "1.2rem", fontWeight: "bold" }}>
        {status}
      </div>
    </div>
  );
}
