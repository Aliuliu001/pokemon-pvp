const test = require('node:test');
const assert = require('node:assert/strict');
const picker = require('../js/avatar-picker.js');

test('keeps every default and custom avatar, deduplicated by Pokédex ID', () => {
  const merged = picker.mergeAvatarChoices(
    [{ id: '25', name: 'PIKACHU' }, { id: '6', name: 'CHARIZARD' }],
    [{ id: '6', name: 'OLD CHARIZARD' }, { id: '94', name: 'GENGAR' }]
  );
  assert.deepEqual(merged.map((p) => p.id), ['25', '6', '94']);
  assert.equal(merged[1].name, 'CHARIZARD');
});

test('finds a Pokémon by name or an optional # Pokédex number', () => {
  const choices = [
    { id: '25', name: 'PIKACHU' },
    { id: '94', name: 'GENGAR' },
    { id: '150', name: 'MEWTWO' }
  ];
  assert.deepEqual(picker.filterAvatarChoices(choices, 'gen').map((p) => p.id), ['94']);
  assert.deepEqual(picker.filterAvatarChoices(choices, '#150').map((p) => p.name), ['MEWTWO']);
  assert.deepEqual(picker.filterAvatarChoices(choices, '25').map((p) => p.name), ['PIKACHU']);
});

test('adds catalog avatars without discarding existing choices and respects Show more batches', () => {
  const existing = [{ id: '25', name: 'PIKACHU' }];
  const catalog = Array.from({ length: 125 }, (_, index) => ({ id: String(index + 1), name: `POKEMON-${index + 1}` }));
  const merged = picker.mergeAvatarChoices(existing, catalog);
  assert.equal(merged.length, 125);
  assert.equal(picker.visibleAvatarChoices(merged, 60).length, 60);
  assert.equal(picker.visibleAvatarChoices(merged, 120).length, 120);
  assert.equal(picker.visibleAvatarChoices(merged, 180).length, 125);
});

test('normalizes an incomplete catalog record to a safe complete team config', () => {
  const pokemon = picker.toTeamConfig({ id: '94', name: 'gengar' });
  assert.equal(pokemon.id, '94');
  assert.equal(pokemon.name, 'GENGAR');
  assert.match(pokemon.main, /^#/);
  assert.match(pokemon.rgb, /^\d+, \d+, \d+$/);
  assert.equal(pokemon.pType, 'normal');
});

test('uses fallback artwork only for the same Pokémon ID', () => {
  assert.match(picker.avatarImageUrl('94', 'home'), /\/94\.png$/);
  assert.match(picker.avatarImageUrl('94', 'sprite'), /\/94\.png$/);
  assert.notEqual(picker.avatarImageUrl('94', 'home'), picker.avatarImageUrl('25', 'home'));
});

test('resolves Gloom from API types to its first type instead of gray Normal fallback', () => {
  const gloom = picker.fromPokemonDetails({
    id: 44,
    name: 'gloom',
    types: [{ slot: 2, type: { name: 'poison' } }, { slot: 1, type: { name: 'grass' } }]
  });
  assert.equal(gloom.id, '44');
  assert.equal(gloom.name, 'GLOOM');
  assert.equal(gloom.pType, 'grass');
  assert.equal(gloom.tone, 'green');
  assert.equal(gloom.main, '#22c55e');
  assert.equal(gloom.metadataVersion, 1);
});

test('keeps genuine Normal and Steel type themes distinct from missing metadata', () => {
  const normal = picker.fromPokemonDetails({ id: 133, name: 'eevee', types: [{ slot: 1, type: { name: 'normal' } }] });
  const steel = picker.fromPokemonDetails({ id: 208, name: 'steelix', types: [{ slot: 1, type: { name: 'steel' } }] });
  assert.equal(normal.pType, 'normal');
  assert.equal(normal.tone, 'orange');
  assert.equal(steel.pType, 'steel');
  assert.equal(steel.tone, 'gray');
  assert.equal(picker.needsMetadataRepair(normal), false);
  assert.equal(picker.needsMetadataRepair(steel), false);
  assert.equal(picker.needsMetadataRepair({ id: '44', name: 'GLOOM', pType: 'normal', tone: 'gray', main: '#94a3b8' }), true);
});
