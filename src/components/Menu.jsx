import "../Menu.css";

export default function Menu({ onSelectMode }) {
  return (
    <div className="menu-container">
      <h1>Dice Chess</h1>

      <button onClick={() => onSelectMode("local")}>Play Locally</button>
      <button onClick={() => onSelectMode("ai")}>Play vs AI</button>
    </div>
  );
}
