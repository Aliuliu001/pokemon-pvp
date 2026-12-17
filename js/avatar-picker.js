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

    function visibleAvatarChoices(choices, count) {
        return choices.slice(0, Math.max(0, Number(count) || 0));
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

    return {
        cleanId: cleanId,
        mergeAvatarChoices: mergeAvatarChoices,
        filterAvatarChoices: filterAvatarChoices,
        visibleAvatarChoices: visibleAvatarChoices,
        toTeamConfig: toTeamConfig,
        avatarImageUrl: avatarImageUrl
    };
});
