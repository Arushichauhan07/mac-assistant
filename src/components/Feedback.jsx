export default function Feedback({ msg, onFeedback, onEscalate }) {
  return (
          <div className="feedback">
            {msg.resolved === true ? (
              <span>Marked as fixed.</span>
            ) : msg.ticket ? (
              <span>Ticket {msg.ticket} created. Support has this chat.</span>
            ) : (
              <>
                <span>Did this fix it?</span>
                <button onClick={() => onFeedback(true)}>Yes, it’s fixed</button>
                <button onClick={() => onFeedback(false)}>No, still broken</button>
                {msg.resolved === false && <button className="primary" onClick={onEscalate}>Create support ticket</button>}
              </>
            )}
          </div>
  );
}
