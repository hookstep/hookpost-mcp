import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

// The tools /mcp-oauth lists (live tools/list, 25 Nov 2026).
const OAUTH_TOOLS = [
  'list_channels', 'create_channel_connect_link', 'list_customer_groups', 'get_platform_post_rules',
  'list_pinterest_boards', 'list_slack_channels', 'list_discord_channels', 'list_wordpress_post_options',
  'create_post', 'list_posts', 'update_post_settings', 'update_post_media', 'upload_media_from_url',
];

test('ChatGPT skill names only tools the server lists', () => {
  const skill = read('chatgpt/skills/hookpost/SKILL.md');
  const named = [...skill.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)].map((m) => m[1]);
  assert.ok(named.length > 0);
  for (const name of named) assert.ok(OAUTH_TOOLS.includes(name), `${name} is not a live tool`);
});

test('README opens the plugin in the directory; adding the server by hand is the second way', () => {
  const readme = read('README.md');
  const url = 'https://chatgpt.com/plugins/plugin_asdk_app_6ae08124eac0819192f2cd5da30d12db';
  const [, section] = readme.split('\n### ChatGPT\n');
  const chatgpt = section.split('\n### ')[0];
  assert.ok(chatgpt.includes(url));
  assert.ok(chatgpt.indexOf(url) < chatgpt.indexOf('Add custom MCP server'));
  assert.doesNotMatch(readme, /Developer mode/);
  // every link to the plugin is the same address
  for (const [link] of readme.matchAll(/https:\/\/chatgpt\.com\/plugins\/\w+/g)) assert.equal(link, url);
});

test('ChatGPT listing states the current price', () => {
  const plugin = JSON.parse(read('chatgpt/plugin.json'));
  const text = plugin.extensions['com.openai'].interface.longDescription;
  assert.match(text, /\$7 a month/);
  assert.doesNotMatch(text, /\$19|\$29/);
});
