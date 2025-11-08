import { useState } from "react";
import Menu from "./components/Menu";
import ChessBoardUI from "./components/ChessBoardUI";
import { useChessGame } from "./hooks/useChessGame";
import { formatHistory } from "./utils";
import diceImg from "./assets/dice.png";
import "./App.css";

export default function App() {
  const [mode, setMode] = useState(null); // null = show menu, "local" or "ai"

  const {
    game,
    makeMove,
    undoMove,
    resetGame,
    status,
    history,
    activeCategories,
    diceRolled,
    rollDiceCategories,
  } = useChessGame(mode);

  const onDrop = (source, target) => {
    return !!makeMove({ from: source, to: target, promotion: "q" });
  };

  const categorySymbols = { p: "P", n: "N", b: "B", r: "R", q: "Q", k: "K" };

  const disableRoll =
    diceRolled ||
    status !== "" ||
    (mode === "ai" && game.turn() === "b"); // black = AI turn

  if (!mode) {
    return <Menu onSelectMode={setMode} />;
  }

  return (
    <div className="board-container">
      {/* Dice button + Allowed pieces */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 20,
        }}
      >
        <img
          src={diceImg}
          alt="Roll Dice"
          onClick={() => {
            if (!disableRoll) rollDiceCategories();
          }}
          className={`dice-button ${disableRoll ? "disabled" : ""}`}
          style={{
            width: 60,
            height: 60,
            cursor: disableRoll ? "not-allowed" : "pointer",
            opacity: disableRoll ? 0.5 : 1,
          }}
        />
        {diceRolled && activeCategories.length > 0 && (
          <span style={{ marginLeft: 15, fontSize: "1.3rem", fontWeight: "bold" }}>
            Allowed: {activeCategories.map((type) => categorySymbols[type]).join(", ")}
          </span>
        )}
      </div>

      {/* Board + Move History */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        {/* Chess board */}
        <div>
          <ChessBoardUI
            game={game}
            onDrop={onDrop}
            status={status}
            activeCategories={activeCategories}
          />

          {/* Undo / New Game / Home buttons */}
          <div style={{ marginTop: 20 }}>
            {mode === "local" && (
              <button
                onClick={undoMove}
                style={{ marginRight: 10, padding: "10px 20px", cursor: "pointer" }}
              >
                Undo
              </button>
            )}
            <button
              onClick={resetGame}
              style={{ padding: "10px 20px", cursor: "pointer" }}
            >
              New Game
            </button>
            <button
              onClick={() => setMode(null)}
              style={{ marginLeft: 10, padding: "10px 20px", cursor: "pointer" }}
            >
              Home
            </button>
          </div>
        </div>

        {/* Move history panel */}
        <div
          style={{
            marginLeft: 30,
            textAlign: "left",
            maxHeight: 480,
            overflowY: "auto",
            fontFamily: "monospace",
          }}
        >
          <h3>Move History</h3>
          {history.length > 0 && (
            <ol>
              {formatHistory(history).map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Game status */}
      {status && (
        <div style={{ marginTop: 20, fontSize: "1.5rem", fontWeight: "bold" }}>
          {status}
        </div>
      )}
    </div>
  );
}
