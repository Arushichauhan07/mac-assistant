
export default function Sidebar({
  open,
  chats,
  activeId,
  onNew,
  onSelect,
  onDelete,
}) {
  return (
    <aside className={open ? "open" : ""}>
      <h1>MacAssist</h1>

      <button className="primary" onClick={onNew}>
        New chat
      </button>

      <nav aria-label="Chat history">
        {chats.map((c) => (
          <div className="chat-item" key={c.id}>
            <button
              className={c.id === activeId ? "active" : ""}
              onClick={() => onSelect(c.id)}
            >
              {c.title}
            </button>

            <button
              className="delete-chat"
              title="Delete conversation"
              aria-label={`Delete ${c.title}`}
              onClick={() => {
                if (window.confirm("Delete this conversation?")) {
                  onDelete(c.id);
                }
              }}
            >
              ×
            </button>
          </div>
        ))}
      </nav>
    </aside>
  );
}
