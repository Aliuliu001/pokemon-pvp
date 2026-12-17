(function (root, factory) {
    var api = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (root) root.AvatarPicker = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    var DEFAULT_THEME = {
        tone: 'gray', pType: 'normal', rgb: '148, 163, 184', main: '#94a3b8',
        light: '#e2e8f0', dark: '#475569', text: '#f8fafc'
    };
    var TYPE_THEMES = {
        electric: { tone: 'yellow', rgb: '234, 179, 8', main: '#eab308', light: '#fef08a', dark: '#a16207', text: '#fde047' },
        fire: { tone: 'red', rgb: '239, 68, 68', main: '#ef4444', light: '#fecaca', dark: '#b91c1c', text: '#fca5a5' },
        water: { tone: 'blue', rgb: '56, 189, 248', main: '#38bdf8', light: '#bae6fd', dark: '#0369a1', text: '#7dd3fc' },
        grass: { tone: 'green', rgb: '34, 197, 94', main: '#22c55e', light: '#bbf7d0', dark: '#15803d', text: '#86efac' },
        psychic: { tone: 'purple', rgb: '168, 85, 247', main: '#a855f7', light: '#e9d5ff', dark: '#7e22ce', text: '#d8b4fe' },
        dark: { tone: 'slate', rgb: '71, 85, 105', main: '#475569', light: '#cbd5e1', dark: '#1e293b', text: '#94a3b8' },
        fairy: { tone: 'pink', rgb: '236, 72, 153', main: '#ec4899', light: '#fbcfe8', dark: '#be185d', text: '#f9a8d4' },
        normal: { tone: 'orange', rgb: '249, 115, 22', main: '#f97316', light: '#fed7aa', dark: '#c2410c', text: '#fdba74' },
        fighting: { tone: 'red', rgb: '220, 38, 38', main: '#dc2626', light: '#fecaca', dark: '#991b1b', text: '#f87171' },
        dragon: { tone: 'indigo', rgb: '99, 102, 241', main: '#6366f1', light: '#c7d2fe', dark: '#4338ca', text: '#a5b4fc' },
        ghost: { tone: 'purple', rgb: '147, 51, 234', main: '#9333ea', light: '#e9d5ff', dark: '#6b21a8', text: '#d8b4fe' },
        rock: { tone: 'brown', rgb: '146, 64, 14', main: '#92400e', light: '#fcd34d', dark: '#451a03', text: '#fde68a' },
        ground: { tone: 'orange', rgb: '217, 119, 6', main: '#d97706', light: '#fde68a', dark: '#78350f', text: '#fbbf24' },
        ice: { tone: 'cyan', rgb: '6, 182, 212', main: '#06b6d4', light: '#cffafe', dark: '#0891b2', text: '#67e8f9' },
        poison: { tone: 'purple', rgb: '147, 51, 234', main: '#9333ea', light: '#e9d5ff', dark: '#581c87', text: '#c084fc' },
        flying: { tone: 'blue', rgb: '96, 165, 250', main: '#60a5fa', light: '#dbeafe', dark: '#1e3a8a', text: '#93c5fd' },
        bug: { tone: 'green', rgb: '132, 204, 22', main: '#84cc16', light: '#d9f99d', dark: '#3f6212', text: '#bef264' },
        steel: { tone: 'gray', rgb: '156, 163, 175', main: '#9ca3af', light: '#f3f4f6', dark: '#374151', text: '#d1d5db' }
    };

    function cleanId(value) {
        var id = String(value === undefined || value === null ? '' : value).replace(/^#/, '').trim();
        return /^\d+$/.test(id) && Number(id) > 0 ? id : '';
    }

    function mergeAvatarChoices() {
        var output = [];
        var seen = {};
        for (var argIndex = 0; argIndex < arguments.length; argIndex++) {
            var list = Array.isArray(arguments[argIndex]) ? arguments[argIndex] : [];
            list.forEach(function (entry) {
                var id = cleanId(entry && entry.id);
                if (!id || seen[id]) return;
                seen[id] = true;
                output.push(entry);
            });
        }
        return output;
    }

    function filterAvatarChoices(choices, query) {
        var needle = String(query || '').trim().toLowerCase().replace(/^#/, '');
        if (!needle) return choices.slice();
        return choices.filter(function (pokemon) {
            return cleanId(pokemon.id) === needle || String(pokemon.name || '').toLowerCase().indexOf(needle) !== -1;
        });
    }

    function visibleAvatarChoices(choices, count) { return choices.slice(0, Math.max(0, Number(count) || 0)); }
    function themeForType(type) { return TYPE_THEMES[String(type || '').toLowerCase()] || null; }
    function primaryType(details) {
        var types = Array.isArray(details && details.types) ? details.types.slice() : [];
        types.sort(function (a, b) { return Number(a.slot || 999) - Number(b.slot || 999); });
        return types[0] && types[0].type && String(types[0].type.name || '').toLowerCase();
    }
    function fromPokemonDetails(details) {
        var id = cleanId(details && details.id);
        var type = primaryType(details);
        var theme = themeForType(type);
        if (!id || !theme) return null;
        return Object.assign({}, theme, { id: id, name: String(details.name || ('POKÉMON #' + id)).trim().toUpperCase(), pType: type, metadataVersion: 1 });
    }
    function needsMetadataRepair(pokemon) {
        pokemon = pokemon || {};
        return !!cleanId(pokemon.id) && !pokemon.metadataVersion && pokemon.pType === 'normal' && pokemon.tone === 'gray' && pokemon.main === DEFAULT_THEME.main;
    }
    function toTeamConfig(pokemon) {
        pokemon = pokemon || {};
        var id = cleanId(pokemon.id);
        if (!id) return null;
        var name = String(pokemon.name || ('POKÉMON #' + id)).trim().toUpperCase();
        return Object.assign({}, DEFAULT_THEME, pokemon, { id: id, name: name });
    }
    function avatarImageUrl(id, source) {
        var clean = cleanId(id);
        if (!clean) return '';
        var base = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
        return source === 'sprite' ? base + clean + '.png' : base + 'other/home/' + clean + '.png';
    }

    return { cleanId: cleanId, mergeAvatarChoices: mergeAvatarChoices, filterAvatarChoices: filterAvatarChoices, visibleAvatarChoices: visibleAvatarChoices, themeForType: themeForType, fromPokemonDetails: fromPokemonDetails, needsMetadataRepair: needsMetadataRepair, toTeamConfig: toTeamConfig, avatarImageUrl: avatarImageUrl };
});