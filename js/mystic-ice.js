(function(root, factory) {
    var api = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (root) root.MysticIce = api;
})(typeof window !== 'undefined' ? window : globalThis, function() {
    function getMysticIceProgress(cards, judgedCards) {
        var requiredIndices = (Array.isArray(cards) ? cards : []).reduce(function(indices, card, index) {
            if (!card || !card.isPureBonus) indices.push(index);
            return indices;
        }, []);
        var total = requiredIndices.length;
        var correct = requiredIndices.reduce(function(count, index) {
            return count + (judgedCards && judgedCards.get(index) === true ? 1 : 0);
        }, 0);
        var remaining = Math.max(0, total - correct);
        return {
            total: total,
            correct: correct,
            remaining: remaining,
            frostOpacity: total > 0 ? remaining / total : 1,
            unlocked: total > 0 && remaining === 0
        };
    }

    return { getMysticIceProgress: getMysticIceProgress };
});
