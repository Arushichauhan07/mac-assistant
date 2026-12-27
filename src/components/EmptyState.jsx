import { STARTERS } from "../data/constants";

export default function EmptyState({ busy, onPick }) {
  return (
            <div className="empty">
              <h2>What’s going wrong on your Mac?</h2>
              <p>Describe what you see, or start with a common problem.</p>
              <div className="starters">
                {STARTERS.map(([app, q]) => (
                  <button key={q} disabled={busy} onClick={() => onPick(q, app)}>
                    <strong>{app}</strong>{q}
                  </button>
                ))}
              </div>
            </div>
  );
}
