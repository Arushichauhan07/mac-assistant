
export default function Feedback({ msg, onFeedback }) {
  if (msg.resolved === true) {
    return (
      <div className="feedback">
        <span>
          Marked as fixed. Thank you for your feedback!
        </span>
      </div>
    );
  }

  if (msg.resolved === false) {
    return (
      <div className="feedback">
        <span>Thanks for your feedback.</span>
      </div>
    );
  }

  return (
    <div className="feedback">
      <span>Did this fix it?</span>

      <button onClick={() => onFeedback(true)}>
        Yes, it's fixed
      </button>

      <button onClick={() => onFeedback(false)}>
        No, still broken
      </button>
    </div>
  );
}
