#!/usr/bin/env node
/** Validate the local npm pack inventory without publishing anything. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const file = process.argv[2];
assert.ok(file, 'Usage: node scripts/verify-package.mjs <npm-pack-dry-run.json>');
const packs = JSON.parse(readFileSync(file, 'utf8'));
assert.equal(packs.length, 1);
const pkg = packs[0];
assert.equal(pkg.name, 'store-screenshots');
const paths = new Set(pkg.files.map(entry => entry.path.replaceAll('\\\\', '/')));
const required = [
  'package.json', 'README.md', 'README.zh-CN.md', 'LICENSE', 'SKILL.md',
  'scripts/generate.mjs', 'src/index.mjs', 'templates/poster.html',
  'presets.json', 'themes.json', 'schema/config.schema.json',
  'skills/editorial-promo-design/SKILL.md',
  'skills/editorial-promo-design/assets/editor.html',
  'skills/editorial-promo-design/references/editorial-playbook.md',
  'skills/editorial-promo-design/references/output-profiles.md',
  'docs/ci.md', 'docs/images/social-preview.png', 'docs/images/editorial-panorama.webp',
];
for (const path of required) assert.ok(paths.has(path), 'Missing from package: ' + path);
for (const path of paths) {
  assert.ok(!/(^|\/)(\.git|\.github|node_modules|out|\.debug-html|test)(\/|$)/.test(path), 'Unexpected package path: ' + path);
  assert.ok(!/(^|\/)(\.env(\.[^/]+)?|\.npmrc|credentials\.json|[^/]+\.(pem|key|p12))(\/|$)/i.test(path), 'Sensitive file in package: ' + path);
}
console.log('Package dry-run verified: ' + paths.size + ' files, both skills and local Studio, no build outputs.');
