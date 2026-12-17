const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const logic = fs.readFileSync(path.join(root, 'js', 'logic.js'), 'utf8');

test('avatar headers stay white at rest, hover and focus while using the team type color', () => {
  assert.match(css, /\.avatar-choose-button\s*\{[\s\S]*background:\s*#ffffff/);
  assert.match(css, /\.avatar-choose-button:hover,\s*\.avatar-choose-button:focus-visible\s*\{[\s\S]*background:\s*#ffffff/);
  assert.match(css, /\.avatar-choose-icon\s*\{[\s\S]*color:\s*var\(--t-main(?:,\s*#[0-9a-f]+)?\)/);
  assert.doesNotMatch(html, /avatar-choose-name[^>]*text-white/);
  assert.doesNotMatch(logic, /team\.config\.tone === 'ivory' \|\| team\.config\.tone === 'gray'/);
  assert.match(logic, /selContainer\.style\.borderColor = team\.config\.main/);
  assert.match(logic, /selInput\.style\.color = team\.config\.main/);
  assert.match(logic, /activeHand = document\.getElementById\('active-hand'\)/);
  assert.match(logic, /\[handPanel, activeHand\]\.forEach/);
  assert.match(logic, /#active-hand \.card-cover:not\(\.special-aura\)/);
  assert.match(logic, /cardCover\.classList\.remove\('bg-slate-800'\)/);
  assert.match(logic, /currentTeamColor = window\.teams\[window\.currentTurn\]\.config\.main/);
  assert.match(logic, /style=\"background-color: \$\{cardObj\.isSpecial \? '#1e293b' : currentTeamColor\}/);
});
