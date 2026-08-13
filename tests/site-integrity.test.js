const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');

test('chat layout references only local files that exist', () => {
  const layout = read('_layouts', 'chat.html');
  const references = [...layout.matchAll(/(?:src|href)="(\/[^"{]+)"/g)].map(match => match[1]);
  for (const reference of references) {
    assert.equal(fs.existsSync(path.join(root, reference.slice(1))), true, `Missing ${reference}`);
  }
});

test('tracked source contains no common private-key assignments', () => {
  const files = [
    read('assets', 'js', 'chat-api.js'),
    read('assets', 'js', 'account-chat.js'),
    read('_config.yml')
  ].join('\n');
  assert.doesNotMatch(files, /(sk-[A-Za-z0-9_-]{20,}|service_role\s*[:=])/i);
});
