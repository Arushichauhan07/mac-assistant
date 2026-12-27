import { useRef, useState } from "react";
import { api } from "../api/client";
import { APPS } from "../data/constants";

const uid = () => Math.random().toString(36).slice(2, 10);
const newChat = () => ({ id: uid(), title: "New chat", app: APPS[0], messages: [] });

export default function useChats() {
  const [chats, setChats] = useState(() => [newChat()]);
  const [activeId, setActiveId] = useState(() => chats[0].id);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const abort = useRef(null);

  const chat = chats.find((c) => c.id === activeId);
  const busy = busyId !== null;

  const patchChat = (id, fn) => setChats((all) => all.map((c) => (c.id === id ? fn(c) : c)));
  const patchMsg = (chatId, msgId, changes) =>
    patchChat(chatId, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, ...changes } : m)) }));

  async function send(text = input, app = chat.app) {
    const message = text.trim();
    if (!message || busy) return;
    const id = chat.id;
    const attached = file;
    setInput("");
    setFile(null);
    setError("");
    setBusyId(id);
    patchChat(id, (c) => ({
      ...c,
      app,
      title: c.messages.length ? c.title : message.slice(0, 40),
      messages: [...c.messages, { id: uid(), role: "user", text: message, fileName: attached?.name }],
    }));
    abort.current = new AbortController();
    try {
      const res = await api.sendMessage({ conversationId: id, app, message, file: attached }, abort.current.signal);
      patchChat(id, (c) => ({
        ...c,
        messages: [...c.messages, { id: uid(), role: "assistant", text: res.reply, checks: res.checks, steps: res.steps }],
      }));
    } catch (e) {
      if (e.name !== "AbortError") setError("The answer didn’t arrive. Check your connection and send your message again.");
      setInput(message);
      setFile(attached);
    } finally {
      setBusyId(null);
    }
  }

  async function feedback(msg, resolved) {
    patchMsg(chat.id, msg.id, { resolved });
    try {
      await api.sendFeedback({ conversationId: chat.id, messageId: msg.id, resolved });
    } catch {
      setError("Your feedback wasn’t saved. Try again.");
    }
  }

  async function escalate(msg) {
    const chatId = chat.id;
    try {
      const { ticketId } = await api.createTicket({ conversationId: chatId, app: chat.app, transcript: chat.messages });
      patchMsg(chatId, msg.id, { ticket: ticketId });
    } catch {
      setError("The ticket wasn’t created. Try again.");
    }
  }

  function startChat() {
    const c = newChat();
    setChats((all) => [c, ...all]);
    setActiveId(c.id);
    setError("");
  }

  const select = (id) => { setActiveId(id); setError(""); };
  const setApp = (app) => patchChat(chat.id, (c) => ({ ...c, app }));
  const stop = () => abort.current?.abort();

  return { chats, chat, activeId, input, setInput, file, setFile, busy, busyId, error,
    send, stop, select, startChat, setApp, patchMsg, feedback, escalate };
}
