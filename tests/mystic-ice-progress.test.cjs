const test = require('node:test');
const assert = require('node:assert/strict');
const { getMysticIceProgress } = require('../js/mystic-ice.js');

test('counts only original round cards and melts one cube for each correct judgement', () => {
  const cards = [{}, {}, {}, { isPureBonus: true }];
  const expected = [
    { remaining: 3, frostOpacity: 1, unlocked: false },
    { remaining: 2, frostOpacity: 2 / 3, unlocked: false },
    { remaining: 1, frostOpacity: 1 / 3, unlocked: false },
    { remaining: 0, frostOpacity: 0, unlocked: true }
  ];

  [new Map(), new Map([[0, true]]), new Map([[0, true], [1, true]]), new Map([[0, true], [1, true], [2, true]])]
    .forEach((judgedCards, index) => {
      const progress = getMysticIceProgress(cards, judgedCards);
      assert.deepEqual({ remaining: progress.remaining, frostOpacity: progress.frostOpacity, unlocked: progress.unlocked }, expected[index]);
    });
});

test('is idempotent, relocks when a correct card is changed to wrong, and keeps an empty hand locked', () => {
  const cards = [{}, {}, {}];
  const once = getMysticIceProgress(cards, new Map([[0, true]]));
  const twice = getMysticIceProgress(cards, new Map([[0, true]]));
  assert.deepEqual(twice, once);
  assert.equal(getMysticIceProgress(cards, new Map([[0, false], [1, true], [2, true]])).remaining, 1);
  assert.equal(getMysticIceProgress([], new Map()).unlocked, false);
});

test('keeps the avatar header name centered with a camera icon in a separate left slot', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  ['team1', 'team2'].forEach((team) => {
    assert.match(html, new RegExp(`id="${team}-select-container"[^>]*aria-label="Change Pokémon for ${team === 'team1' ? 'Team Left' : 'Team Right'}"`));
    assert.match(html, new RegExp(`<span class="avatar-choose-icon" aria-hidden="true">[\\s\\S]*?<svg[\\s\\S]*?</svg>[\\s\\S]*?</span>[\\s\\S]*?<span id="${team}-select"`));
  });
  const headerSection = html.slice(html.indexOf('<!-- TEAM 1 -->'), html.indexOf('<!-- CENTER -->')) + html.slice(html.indexOf('<!-- TEAM 2 -->'), html.indexOf('<!-- UI TOOLS -->'));
  assert.doesNotMatch(headerSection, /CHOOSE AVATAR/);
});
