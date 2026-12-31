
import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { APPS } from "../data/constants";

const uid = () => Math.random().toString(36).slice(2, 10);

const newChat = () => ({
  id: uid(),
  backendConversationId: null,
  title: "New chat",
  app: APPS[0],
  messages: [],
});

export default function useChats() {
  const [chats, setChats] = useState(() => [newChat()]);
  const [activeId, setActiveId] = useState(null);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const abort = useRef(null);

  // Set initial active chat after component initialization
  useEffect(() => {
    setActiveId((current) => current || chats[0]?.id);
  }, [chats]);

  // Load saved conversations
  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      try {
        const saved = await api.listConversations();

        if (cancelled || !Array.isArray(saved)) return;

        const savedChats = saved.map((conversation) => ({
          id: uid(),
          backendConversationId: conversation.id,
          title: conversation.title || "New chat",
          app: APPS[0],
          messages: [],
        }));

        if (cancelled) return;

        setChats((current) => {
          const localChats = current.filter(
            (chat) => !chat.backendConversationId
          );

          return [...localChats, ...savedChats];
        });
      } catch (e) {
        console.error("Failed to load conversations:", e);
      }
    }

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, []);

  const chat = chats.find((c) => c.id === activeId);
  const busy = busyId !== null;

  const patchChat = (id, fn) => {
    setChats((all) =>
      all.map((c) => (c.id === id ? fn(c) : c))
    );
  };

  const patchMsg = (chatId, msgId, changes) => {
    patchChat(chatId, (c) => ({
      ...c,
      messages: c.messages.map((m) =>
        m.id === msgId ? { ...m, ...changes } : m
      ),
    }));
  };

  // Send a message
  async function send(text = input, app = chat?.app) {
    const message = text.trim();

    if (!message || busy || !chat) return;

    const id = chat.id;
    const attached = file;

    setInput("");
    setFile(null);
    setError("");
    setBusyId(id);

    patchChat(id, (c) => ({
      ...c,
      app,
      title:
        c.messages.length === 0
          ? message.slice(0, 40)
          : c.title,
      messages: [
        ...c.messages,
        {
          id: uid(),
          role: "user",
          text: message,
          fileName: attached?.name || null,
        },
      ],
    }));

    const controller = new AbortController();
    abort.current = controller;

    try {
      const res = await api.sendMessage(
        {
          conversationId: chat.backendConversationId || undefined,
          app,
          message,
          file: attached,
        },
        controller.signal
      );

      patchChat(id, (c) => ({
        ...c,
        backendConversationId:
          res.conversation_id || c.backendConversationId,
        messages: [
          ...c.messages,
          {
            id: res.message_id || uid(),
            role: "assistant",
            text: res.answer || "",
            citations: res.citations || [],
            agentSteps: res.agent_steps || [],
            securityMeta: res.security || null,
            confidence: res.confidence ?? null,
            ticket: res.escalated_ticket_id || null,
            resolved: null,
          },
        ],
      }));
    } catch (e) {
      if (e.name !== "AbortError") {
        console.error("Send message failed:", e);
        setError(
          "The answer didn't arrive. Check your connection and try again."
        );
      }

      setInput(message);
      setFile(attached);
    } finally {
      setBusyId(null);
      abort.current = null;
    }
  }

  // Submit feedback
  async function feedback(msg, resolved) {
    if (!chat) return;

    const previousValue = msg.resolved;

    patchMsg(chat.id, msg.id, { resolved });

    try {
      await api.sendFeedback({
        messageId: msg.id,
        rating: resolved ? 1 : -1,
        comment: null,
      });
    } catch (e) {
      console.error("Feedback failed:", e);

      patchMsg(chat.id, msg.id, {
        resolved: previousValue,
      });

      setError("Your feedback wasn't saved. Please try again.");
    }
  }

  // Delete a conversation
  async function deleteChat(id) {
    const target = chats.find((c) => c.id === id);

    if (!target) return;

    try {
      if (target.backendConversationId) {
        await api.deleteConversation(
          target.backendConversationId
        );
      }

      if (busyId === id) {
        abort.current?.abort();
      }

      const remainingChats = chats.filter(
        (c) => c.id !== id
      );

      if (remainingChats.length === 0) {
        const replacement = newChat();

        setChats([replacement]);
        setActiveId(replacement.id);
      } else {
        setChats(remainingChats);

        if (activeId === id) {
          setActiveId(remainingChats[0].id);
        }
      }

      if (activeId === id) {
        setInput("");
        setFile(null);
      }

      setError("");
    } catch (e) {
      console.error("Delete conversation failed:", e);
      setError(
        "Could not delete this conversation. Please try again."
      );
    }
  }

  // Start a new chat
  function startChat() {
    const c = newChat();

    setChats((all) => [c, ...all]);
    setActiveId(c.id);
    setInput("");
    setFile(null);
    setError("");
  }

  // Select and load an existing conversation
  async function select(id) {
    setActiveId(id);
    setError("");

    const selectedChat = chats.find((c) => c.id === id);

    if (!selectedChat) return;
    if (!selectedChat.backendConversationId) return;
    if (selectedChat.messages.length > 0) return;

    try {
      const data = await api.getConversation(
        selectedChat.backendConversationId
      );

      const conversation = data?.conversation ?? data;

      if (!conversation || !Array.isArray(conversation.messages)) {
        throw new Error("Invalid conversation response");
      }

      const messages = conversation.messages.map((m) => ({
        ...m,
        id: m.id || uid(),
        role: m.role || "assistant",
        text: m.content ?? "",
        citations: m.citations ?? [],
        agentSteps: m.agent_steps ?? [],
        securityMeta: m.security_meta ?? null,
        confidence: m.confidence ?? null,
        resolved:
          m.feedback_rating === 1
            ? true
            : m.feedback_rating === -1
              ? false
              : null,
      }));

      patchChat(id, (c) => ({
        ...c,
        backendConversationId:
          conversation.id ?? c.backendConversationId,
        title: conversation.title ?? c.title,
        messages,
      }));
    } catch (e) {
      console.error("Failed to load conversation:", e);
      setError(
        "Could not load conversation history. Please try again."
      );
    }
  }

  // Change selected application
  function setApp(app) {
    if (!chat) return;

    patchChat(chat.id, (c) => ({
      ...c,
      app,
    }));
  }

  // Stop an ongoing request
  function stop() {
    abort.current?.abort();
  }

  return {
    chats,
    chat,
    activeId,
    input,
    setInput,
    file,
    setFile,
    busy,
    busyId,
    error,
    send,
    stop,
    select,
    startChat,
    setApp,
    patchMsg,
    feedback,
    deleteChat,
  };
}
