/** Pure conversation-state helpers shared by the UI and Node tests. */
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ChatState = api;
})(typeof window !== 'undefined' ? window : globalThis, () => {
  'use strict';

  function remove(messages, id) {
    return messages.filter(message => message.id !== id);
  }

  function updateContent(messages, id, content) {
    return messages.map(message => message.id === id ? { ...message, content } : message);
  }

  function prepareRetry(messages, assistantId) {
    const assistantIndex = messages.findIndex(message => message.id === assistantId && message.role === 'assistant');
    if (assistantIndex < 0) return { prompt: '', context: messages.slice() };

    let userIndex = assistantIndex - 1;
    while (userIndex >= 0 && messages[userIndex].role !== 'user') userIndex--;
    if (userIndex < 0) return { prompt: '', context: messages.slice(0, assistantIndex) };

    return {
      prompt: messages[userIndex].content,
      context: messages.slice(0, userIndex + 1)
    };
  }

  function createId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function normalize(messages, idFactory = createId) {
    const prefix = idFactory();
    return (Array.isArray(messages) ? messages : [])
      .filter(message => message && typeof message.content === 'string')
      .map((message, index) => ({ ...message, id: message.id || `${prefix}-${index}` }));
  }

  function create(role, content) {
    return { id: createId(), role, content };
  }

  function truncateAfter(messages, id) {
    const index = messages.findIndex(message => message.id === id);
    return index < 0 ? messages.slice() : messages.slice(0, index + 1);
  }

  return { remove, updateContent, prepareRetry, normalize, create, truncateAfter };
});
