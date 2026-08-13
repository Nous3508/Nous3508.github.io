const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');

test('AI Chat loads the shared navigation controller so its active light bar is shown', () => {
  const layout = fs.readFileSync(path.join(root, '_layouts', 'chat.html'), 'utf8');
  assert.match(layout, /<script src="\/assets\/js\/main\.js"><\/script>/);
});
