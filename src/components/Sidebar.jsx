export default function Sidebar({ open, chats, activeId, onNew, onSelect }) {
  return (
      <aside className={open ? "open" : ""}>
        <h1>MacAssist</h1>
        <button className="primary" onClick={onNew}>New chat</button>
        <nav aria-label="Chat history">
          {chats.map((c) => (
            <button key={c.id} className={c.id === activeId ? "active" : ""}
              onClick={() => onSelect(c.id)}>
              {c.title}
            </button>
          ))}
        </nav>
      </aside>

  );
}
