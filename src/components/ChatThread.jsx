import { useEffect, useRef } from "react";
import Answer from "./Answer";
import EmptyState from "./EmptyState";

export default function ChatThread({ chat, busy, busyId, send, patchMsg, feedback, escalate }) {
  const end = useRef(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chat.messages.length, busyId]);

  return (
        <section className="thread" aria-live="polite">
          {chat.messages.length === 0 && <EmptyState busy={busy} onPick={send} />}
          {chat.messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="user">
                {m.text}
                {m.fileName && <small>Attached: {m.fileName}</small>}
              </div>
            ) : (
              <Answer key={m.id} msg={m}
                onToggle={(i) => {
                  const done = m.done || [];
                  patchMsg(chat.id, m.id, { done: done.includes(i) ? done.filter((x) => x !== i) : [...done, i] });
                }}
                onFeedback={(r) => feedback(m, r)}
                onEscalate={() => escalate(m)} />
            )
          )}
          {busyId === chat.id && <p className="thinking">Diagnosing the problem…</p>}
          <div ref={end} />
        </section>

  );
}
