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

function sseResponse(events, trailingNewline = true) {
  const suffix = trailingNewline ? '\n' : '';
  return new Response(events.map(event => `data: ${JSON.stringify(event)}\n\n`).join('').trimEnd() + suffix, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' }
  });
}

function runStream(messages, config) {
  return new Promise((resolve, reject) => {
    let content = '';
    let reasoning = '';
    ChatAPI.chatAPI.streamChat(
      messages,
      config,
      chunk => { content += chunk; },
      () => resolve({ content, reasoning }),
      reject,
      chunk => { reasoning += chunk; }
    );
  });
}

test('OpenAI-compatible SSE preserves the final event without a trailing newline', async () => {
  storage.clear();
  ChatAPI.apiManager.setKey('deepseek', { key: 'test-key' });
  global.fetch = async () => sseResponse([
    { choices: [{ delta: { content: 'hello ' } }] },
    { choices: [{ delta: { content: 'world' } }] }
  ], false);

  const result = await runStream([{ role: 'user', content: 'Hi' }], {
    provider: 'deepseek', model: 'deepseek-chat', temperature: 0.7
  });

  assert.equal(result.content, 'hello world');
});

test('Gemini streams with header authentication and does not expose its key in the URL', async () => {
  storage.clear();
  ChatAPI.apiManager.setKey('google', { key: 'gemini-secret' });
  let request;
  global.fetch = async (url, options) => {
    request = { url, options };
    return sseResponse([
      { candidates: [{ content: { parts: [{ text: 'hello ' }] } }] },
      { candidates: [{ content: { parts: [{ text: 'world' }] } }] }
    ], false);
  };

  const result = await runStream([{ role: 'user', content: 'Hi' }], {
    provider: 'google', model: 'gemini-3.5-flash', temperature: 0.7
  });

  assert.equal(result.content, 'hello world');
  assert.match(request.url, /streamGenerateContent\?alt=sse$/);
  assert.equal(request.options.headers['x-goog-api-key'], 'gemini-secret');
  assert.equal(new URL(request.url).searchParams.has('key'), false);
});

test('provider errors are translated into actionable user messages', () => {
  assert.equal(ChatAPI.describeError(new Error('HTTP 401'), 'zh'), 'API Key 无效或已过期，请到设置页更新 Key。');
  assert.equal(ChatAPI.describeError(new Error('rate limit exceeded'), 'en'), 'Too many requests. Wait a moment and try again.');
  assert.match(ChatAPI.describeError(new TypeError('Failed to fetch'), 'zh'), /网络|跨域/);
});

test('DeepSeek uses current V4 identifiers and migrates retired aliases', () => {
  storage.clear();
  localStorage.setItem('nous_chat_config', JSON.stringify({ provider: 'deepseek', model: 'deepseek-chat' }));

  assert.deepEqual(ChatAPI.PROVIDERS.deepseek.models.map(model => model.id), [
    'deepseek-v4-flash',
    'deepseek-v4-pro'
  ]);
  assert.equal(ChatAPI.apiManager.getConfig().model, 'deepseek-v4-flash');
});
