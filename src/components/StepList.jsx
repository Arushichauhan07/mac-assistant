
export default function StepList({ msg, onToggle }) {
  const steps = Array.isArray(msg.steps) ? msg.steps : [];
  const done = Array.isArray(msg.done) ? msg.done : [];

  if (steps.length === 0) return null;

  return (
    <>
      <div className="progress">
        <progress
          value={done.length}
          max={steps.length}
        />
        <span>
          {done.length} of {steps.length} tried
        </span>
      </div>

      <ol className="steps">
        {steps.map((s, i) => {
          const title =
            typeof s === "string"
              ? s
              : s?.title ??
              s?.name ??
              s?.step ??
              s?.instruction ??
              s?.action ??
              s?.content ??
              s?.description ??
              `Step ${i + 1}`;

          const detail =
            typeof s === "object" && s !== null
              ? s.detail ?? s.explanation ?? ""
              : "";

          return (
            <li
              key={s?.id ?? i}
              className={done.includes(i) ? "tried" : ""}
            >
              <label>
                <input
                  type="checkbox"
                  checked={done.includes(i)}
                  onChange={() => onToggle(i)}
                />

                <span>
                  <strong>{i + 1}. {title}</strong>
                  {detail && <small>{detail}</small>}
                </span>
              </label>
            </li>
          );
        })}
      </ol>
    </>
  );
}
