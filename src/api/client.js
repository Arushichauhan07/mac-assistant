// Set USE_MOCK to false and API_BASE to your server.
// POST /chat     (FormData: conversationId, app, message, file?) -> { reply, checks[], steps[{title, detail}] }
// POST /feedback { conversationId, messageId, resolved }
// POST /tickets  { conversationId, app, transcript } -> { ticketId }
const USE_MOCK = true;
const API_BASE = "/api";

const wait = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Stopped", "AbortError"));
    });
  });

async function request(path, options) {
  const res = await fetch(API_BASE + path, options);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}
const json = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const api = {
  async sendMessage({ conversationId, app, message, file }, signal) {
    if (USE_MOCK) {
      await wait(1400, signal);
      return {
        reply: `This is a sample answer for ${app}. Try these steps in order and stop when the problem goes away.`,
        checks: ["Read your description", `Searched ${app} help articles`, "Picked the safest fixes first"],
        steps: [
          { title: `Quit and reopen ${app}`, detail: "Press ⌘Q, wait a few seconds, then open it again. If it won’t quit, press ⌥⌘Esc." },
          { title: "Restart your Mac", detail: "Choose Apple menu > Restart. This clears temporary problems." },
          { title: "Install updates", detail: "Open System Settings > General > Software Update." },
        ],
      };
    }
    const form = new FormData();
    form.append("conversationId", conversationId);
    form.append("app", app);
    form.append("message", message);
    if (file) form.append("file", file);
    return request("/chat", { method: "POST", body: form, signal });
  },
  async sendFeedback(payload) {
    if (!USE_MOCK) await request("/feedback", json(payload));
  },
  async createTicket(payload) {
    if (USE_MOCK) return { ticketId: "DEMO-" + Math.floor(1000 + Math.random() * 9000) };
    return request("/tickets", json(payload));
  },
};
