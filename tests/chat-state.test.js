const assert = require('node:assert/strict');
const test = require('node:test');

const ChatState = require('../assets/js/chat-state.js');

test('deleting a rendered message removes the same message from conversation context', () => {
  const messages = [
    { id: 'u1', role: 'user', content: 'first' },
    { id: 'a1', role: 'assistant', content: 'answer one' },
    { id: 'u2', role: 'user', content: 'second' }
  ];

  assert.deepEqual(ChatState.remove(messages, 'a1'), [
    { id: 'u1', role: 'user', content: 'first' },
    { id: 'u2', role: 'user', content: 'second' }
  ]);
});

test('editing a user message updates only the selected conversation entry', () => {
  const messages = [
    { id: 'u1', role: 'user', content: 'old question' },
    { id: 'a1', role: 'assistant', content: 'answer' }
  ];

  assert.deepEqual(ChatState.updateContent(messages, 'u1', 'new question'), [
    { id: 'u1', role: 'user', content: 'new question' },
    { id: 'a1', role: 'assistant', content: 'answer' }
  ]);
});

test('retrying an AI response keeps context through its matching user prompt only', () => {
  const messages = [
    { id: 'u1', role: 'user', content: 'first' },
    { id: 'a1', role: 'assistant', content: 'answer one' },
    { id: 'u2', role: 'user', content: 'second' },
    { id: 'a2', role: 'assistant', content: 'answer two' },
    { id: 'u3', role: 'user', content: 'third' }
  ];

  const retry = ChatState.prepareRetry(messages, 'a2');
  assert.equal(retry.prompt, 'second');
  assert.deepEqual(retry.context, [
    { id: 'u1', role: 'user', content: 'first' },
    { id: 'a1', role: 'assistant', content: 'answer one' },
    { id: 'u2', role: 'user', content: 'second' }
  ]);
});

test('legacy history receives stable message IDs without changing its content', () => {
  const normalized = ChatState.normalize([
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'hi' }
  ], () => 'fixed-id');

  assert.equal(normalized[0].id, 'fixed-id-0');
  assert.equal(normalized[1].id, 'fixed-id-1');
  assert.deepEqual(normalized.map(({ role, content }) => ({ role, content })), [
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'hi' }
  ]);
});

test('truncating after an edited prompt removes every later response and prompt', () => {
  const messages = [
    { id: 'u1', role: 'user', content: 'edited' },
    { id: 'a1', role: 'assistant', content: 'old answer' },
    { id: 'u2', role: 'user', content: 'later question' }
  ];

  assert.deepEqual(ChatState.truncateAfter(messages, 'u1'), [
    { id: 'u1', role: 'user', content: 'edited' }
  ]);
});
