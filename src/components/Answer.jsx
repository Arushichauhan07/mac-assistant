
import Feedback from "./Feedback";

export default function Answer({ msg, onFeedback }) {
  return (
    <div className="answer">
      <p>{msg.text}</p>

      {msg.citations?.length > 0 && (
        <details>
          <summary>Sources</summary>

          <ul>
            {msg.citations.map((citation, index) => (
              <li key={citation.document_id || index}>
                <strong>
                  {citation.title || "Reference"}
                </strong>

                {citation.snippet && (
                  <p>{citation.snippet}</p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      {msg.ticket && (
        <p>
          IT Support escalation reference: {msg.ticket}
        </p>
      )}

      <Feedback msg={msg} onFeedback={onFeedback} />
    </div>
  );
}
