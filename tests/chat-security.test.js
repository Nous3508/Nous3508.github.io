const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');

test('third-party API keys never enter the Supabase chat settings payload', () => {
  const api = read('assets', 'js', 'supabase-init.js');
  const account = read('assets', 'js', 'account-chat.js');

  assert.doesNotMatch(api, /api_keys\s*:/);
  assert.doesNotMatch(account, /api_keys\s*:/);
  assert.doesNotMatch(account, /data\.api_keys/);
});

test('database setup removes the legacy API key column', () => {
  const sql = read('_supabase_setup.sql');
  assert.doesNotMatch(sql, /api_keys\s+JSONB/i);
  assert.match(sql, /DROP COLUMN IF EXISTS api_keys/i);
});
