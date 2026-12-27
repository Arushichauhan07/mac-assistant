import { useRef } from "react";

export default function Composer({ input, setInput, file, setFile, error, busy, onSend, onStop }) {
  const fileRef = useRef(null);
  return (
        <footer>
          {error && <p className="error" role="alert">{error}</p>}
          {file && (
            <p className="chip">{file.name} <button onClick={() => setFile(null)}>Remove</button></p>
          )}
          <div className="composer">
            <input ref={fileRef} type="file" accept="image/*,.log,.txt" hidden
              onChange={(e) => { setFile(e.target.files[0] || null); e.target.value = ""; }} />
            <button onClick={() => fileRef.current.click()}>Attach</button>
            <textarea rows={2} value={input} aria-label="Describe your problem"
              placeholder="Example: my Mac’s camera doesn’t work in Zoom"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  onSend();
                }
              }} />
            {busy ? (
              <button onClick={() => onStop()}>Stop</button>
            ) : (
              <button className="primary" disabled={!input.trim()} onClick={() => onSend()}>Send</button>
            )}
          </div>
        </footer>
  );
}
