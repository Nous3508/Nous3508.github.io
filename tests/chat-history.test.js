const assert = require('node:assert/strict');
const test = require('node:test');

const storage = new Map();
global.window = global;
global.localStorage = {
  getItem: key => storage.has(key) ? storage.get(key) : null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key)
};

require('../assets/js/chat-api.js');

test('a manually renamed conversation keeps its title after later message updates', () => {
  storage.clear();
  const history = ChatAPI.chatHistory;
  const session = history.create([
    { id: 'u1', role: 'user', content: 'automatic title' },
    { id: 'a1', role: 'assistant', content: 'answer' }
  ]);

  history.rename(session.id, 'My useful thread');
  history.update(session.id, [
    ...session.messages,
    { id: 'u2', role: 'user', content: 'follow up' }
  ]);

  assert.equal(history.getAll()[0].title, 'My useful thread');
});

test('history search is case-insensitive and matches conversation titles', () => {
  storage.clear();
  const history = ChatAPI.chatHistory;
  const first = history.create([{ role: 'user', content: 'STM32 timers' }]);
  history.create([{ role: 'user', content: 'CSS polish' }]);
  history.rename(first.id, 'Embedded Notes');

  assert.deepEqual(history.search('embedded').map(item => item.title), ['Embedded Notes']);
});

test('history save reports storage quota failures instead of throwing', () => {
  const original = global.localStorage.setItem;
  global.localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  assert.equal(ChatAPI.chatHistory.saveAll([]), false);
  global.localStorage.setItem = original;
});

test('malformed but valid JSON history is treated as an empty list', () => {
  storage.clear();
  localStorage.setItem('nous_chat_history', JSON.stringify({ unexpected: true }));
  assert.deepEqual(ChatAPI.chatHistory.getAll(), []);
  assert.deepEqual(ChatAPI.chatHistory.search('anything'), []);
});
