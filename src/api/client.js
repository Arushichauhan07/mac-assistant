
const API_BASE =
  "https://edge-conversational-assistant-605870540238.asia-south1.run.app";

const USER_ID = "anonymous";
const USER_ROLE = "employee";

// Build query strings without empty parameters
function queryString(params = {}) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });

  const result = search.toString();
  return result ? `?${result}` : "";
}

// Common API request handler
async function request(path, options = {}, responseType = "json") {
  const res = await fetch(`${API_BASE}${path}`, options);

  if (!res.ok) {
    let message = `Request failed (${res.status})`;

    try {
      const errorData = await res.json();

      if (Array.isArray(errorData.detail)) {
        message = errorData.detail
          .map((item) => item.msg)
          .join(", ");
      } else if (typeof errorData.detail === "string") {
        message = errorData.detail;
      } else {
        message = errorData.message || message;
      }
    } catch {
      // Keep the HTTP status message
    }

    throw new Error(message);
  }

  if (res.status === 204) return null;

  if (responseType === "blob") return res.blob();
  if (responseType === "text") return res.text();

  return res.json();
}

const json = (body, method = "POST") => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const get = () => ({ method: "GET" });
const remove = () => ({ method: "DELETE" });

// ------------------------------------
// API METHODS
// ------------------------------------

export const api = {
  // HEALTH AND ROOT

  async health() {
    return request("/api/health", get());
  },

  async getRoot() {
    return request("/", get());
  },

  // CHAT

  async sendMessage(
    { conversationId, app, message, file, pageContext },
    signal
  ) {
    let attachmentIds = [];

    if (file) {
      const attachment = await api.uploadAttachment(
        { file, conversationId },
        signal
      );

      if (attachment?.id) {
        attachmentIds = [attachment.id];
      }
    }

    const payload = {
      message,
      ...(conversationId
        ? { conversation_id: conversationId }
        : {}),
      user_id: USER_ID,
      user_role: USER_ROLE,
      app_hint: app || null,
      page_context: pageContext || null,
      attachment_ids: attachmentIds,
    };

    return request(
      "/api/chat",
      {
        ...json(payload),
        signal,
      }
    );
  },

  // CONVERSATIONS

  async listConversations(limit = 50) {
    return request(
      `/api/conversations${queryString({
        user_id: USER_ID,
        limit,
      })}`,
      get()
    );
  },

  async getConversation(conversationId) {
    return request(
      `/api/conversations/${encodeURIComponent(conversationId)}`,
      get()
    );
  },

  async deleteConversation(conversationId) {
    return request(
      `/api/conversations/${encodeURIComponent(conversationId)}`,
      remove()
    );
  },

  // FEEDBACK

  async sendFeedback({ messageId, rating, comment = null }) {
    return request(
      `/api/messages/${encodeURIComponent(messageId)}/feedback`,
      json({ rating, comment })
    );
  },

  // ATTACHMENTS

  async uploadAttachment({ file, conversationId }, signal) {
    const form = new FormData();

    form.append("file", file);
    form.append("user_id", USER_ID);

    if (conversationId) {
      form.append("conversation_id", conversationId);
    }

    return request(
      "/api/attachments",
      {
        method: "POST",
        body: form,
        signal,
      }
    );
  },

  async listAttachments({
    conversationId,
    userId = USER_ID,
    limit = 50,
  } = {}) {
    return request(
      `/api/attachments${queryString({
        conversation_id: conversationId,
        user_id: userId,
        limit,
      })}`,
      get()
    );
  },

  async getAttachment(attachmentId) {
    return request(
      `/api/attachments/${encodeURIComponent(attachmentId)}`,
      get()
    );
  },

  async deleteAttachment(attachmentId) {
    return request(
      `/api/attachments/${encodeURIComponent(attachmentId)}`,
      remove()
    );
  },

  async downloadAttachment(attachmentId) {
    return request(
      `/api/attachments/${encodeURIComponent(attachmentId)}/download`,
      get(),
      "blob"
    );
  },

  // BROWSER EXTENSION

  async getExtensionInfo() {
    return request("/api/extension/manifest-info", get());
  },

  async registerExtension(payload) {
    return request(
      "/api/extension/register",
      json({
        ...payload,
        user_id: payload.user_id || USER_ID,
        user_role: payload.user_role || USER_ROLE,
      })
    );
  },

  async quickTroubleshoot(payload) {
    return request(
      "/api/extension/quick-troubleshoot",
      json({
        ...payload,
        user_id: payload.user_id || USER_ID,
        user_role: payload.user_role || USER_ROLE,
      })
    );
  },

  // KNOWLEDGE BASE

  async listKnowledgeDocuments({
    appName,
    userRole = USER_ROLE,
  } = {}) {
    return request(
      `/api/knowledge/documents${queryString({
        app_name: appName,
        user_role: userRole,
      })}`,
      get()
    );
  },

  async createKnowledgeDocument(payload) {
    return request(
      "/api/knowledge/documents",
      json(payload)
    );
  },

  async getKnowledgeDocument(documentId) {
    return request(
      `/api/knowledge/documents/${encodeURIComponent(documentId)}`,
      get()
    );
  },

  async deleteKnowledgeDocument(documentId) {
    return request(
      `/api/knowledge/documents/${encodeURIComponent(documentId)}`,
      remove()
    );
  },

  async searchKnowledge({
    query,
    topK = 4,
    appName,
    userRole = USER_ROLE,
  }) {
    return request(
      "/api/knowledge/search",
      json({
        query,
        top_k: topK,
        app_name: appName || null,
        user_role: userRole,
      })
    );
  },

  // SUPPORT TICKETS
  // The documented backend does not support ticket creation.

  async listTickets({ status, limit = 50 } = {}) {
    return request(
      `/api/tickets${queryString({ status, limit })}`,
      get()
    );
  },

  async updateTicketStatus(ticketId, status) {
    return request(
      `/api/tickets/${encodeURIComponent(ticketId)}`,
      json({ status }, "PATCH")
    );
  },

  // SECURITY AND AUDIT

  async listAuditLogs({
    action,
    severity,
    limit = 100,
  } = {}) {
    return request(
      `/api/security/audit-logs${queryString({
        action,
        severity,
        limit,
      })}`,
      get()
    );
  },

  async getSecurityStats() {
    return request("/api/security/stats", get());
  },
};
