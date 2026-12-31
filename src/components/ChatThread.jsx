
import { useEffect, useRef } from "react";
import Answer from "./Answer";
import EmptyState from "./EmptyState";

export default function ChatThread({
  chat,
  busy,
  busyId,
  send,
  feedback,
}) {
  const end = useRef(null);

  useEffect(() => {
    end.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [chat?.messages.length, busyId]);

  if (!chat) return null;

  return (
    <section className="thread" aria-live="polite">
      {chat.messages.length === 0 && (
        <EmptyState busy={busy} onPick={send} />
      )}

      {chat.messages.map((m) =>
        m.role === "user" ? (
          <div key={m.id} className="user">
            {m.text}

            {m.fileName && (
              <small>Attached: {m.fileName}</small>
            )}
          </div>
        ) : (
          <Answer
            key={m.id}
            msg={m}
            onFeedback={(resolved) => feedback(m, resolved)}
          />
        )
      )}

      {busyId === chat.id && (
        <p className="thinking">Diagnosing the problem…</p>
      )}

      <div ref={end} />
    </section>
  );
}
