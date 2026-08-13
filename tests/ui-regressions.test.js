const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('About is the last primary navigation entry', () => {
  const nav = read('_includes/nav.html');
  const about = nav.indexOf('href="/about/"');
  const chat = nav.indexOf('href="/chat/"');
  assert.ok(about > chat, 'About should appear after AI Chat');
});

test('logged-out visitors can open local settings without an account redirect', () => {
  const auth = read('assets/js/supabase-auth.js');
  assert.doesNotMatch(auth, /if\s*\(!user\)[\s\S]{0,120}window\.location\.href\s*=\s*['"]\/['"]/);
  assert.match(auth, /renderAccountGuest/);
  const account = read('account/index.md');
  assert.match(account, /id="ai-chat-settings"/);
});

test('AI Chat uses styled scrollbars and a custom depth range', () => {
  const css = read('assets/css/chat.css');
  assert.match(css, /\.chat-messages\s*\{[^}]*scrollbar-width:\s*thin/s);
  assert.match(css, /\.chat-depth-slider::?-webkit-slider-runnable-track/);
  assert.match(css, /\.chat-sidebar-item::before/);
});
