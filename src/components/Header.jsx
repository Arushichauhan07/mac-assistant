import { APPS } from "../data/constants";

export default function Header({ app, menuOpen, onMenu, onApp }) {
  return (
        <header>
          <button className="menu" onClick={() => onMenu()} aria-expanded={menuOpen}>Chats</button>
          <label>
            App with the problem{" "}
            <select value={app} onChange={(e) => onApp(e.target.value)}>
              {APPS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
        </header>

  );
}
