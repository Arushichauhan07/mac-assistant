import StepList from "./StepList";
import Feedback from "./Feedback";

export default function Answer({ msg, onToggle, onFeedback, onEscalate }) {
  return (
    <div className="answer">
      {msg.checks?.length > 0 && (
        <details>
          <summary>What the assistant checked</summary>
          <ul>{msg.checks.map((c) => <li key={c}>{c}</li>)}</ul>
        </details>
      )}
      <p>{msg.text}</p>
      {msg.steps?.length > 0 && (
        <>
          <StepList msg={msg} onToggle={onToggle} />
          <Feedback msg={msg} onFeedback={onFeedback} onEscalate={onEscalate} />
        </>
      )}
    </div>
  );
}
