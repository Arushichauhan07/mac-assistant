export default function StepList({ msg, onToggle }) {
  const done = msg.done || [];
  return (
    <>
          <div className="progress">
            <progress value={done.length} max={msg.steps.length} />
            <span>{done.length} of {msg.steps.length} tried</span>
          </div>
          <ol className="steps">
            {msg.steps.map((s, i) => (
              <li key={i} className={done.includes(i) ? "tried" : ""}>
                <label>
                  <input type="checkbox" checked={done.includes(i)} onChange={() => onToggle(i)} />
                  <span><strong>{i + 1}. {s.title}</strong><small>{s.detail}</small></span>
                </label>
              </li>
            ))}
          </ol>
    </>
  );
}
