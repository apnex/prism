/*
L2Selector.js
Sovereign Logic Module for Semantic Identity Selection.
Responsibility: Resolve Label Selectors into concrete Entity IDs.
Layer 2: Symbolic Settlement.
v1.2.0: Strictly Name-Sovereign Resolution for L1 Intent.
*/

class L2Selector {
    /**
     * Resolves a selector into a list of matching entities.
     */
    static select(selector, pool) {
        if (!selector) return [];

        let results = pool.filter(entity => {
            // matchId (Used for internal system resolution)
            if (selector.matchId && entity.id !== selector.matchId) return false;

            // matchName (Primary L1 Semantic Match)
            if (selector.matchName && entity.name !== selector.matchName) return false;

            // matchTags
            if (selector.matchTags) {
                for (const [key, value] of Object.entries(selector.matchTags)) {
                    if (key === 'name') {
                        if (entity.name !== value) return false;
                        continue;
                    }
                    if (key === 'id') {
                        if (entity.id !== value) return false;
                        continue;
                    }

                    if (value === undefined || value === null || value === true) {
                        if (!entity.tags || !(key in entity.tags)) return false;
                    } else {
                        if (!entity.tags || entity.tags[key] !== value) return false;
                    }
                }
            }

            return true;
        });

        // Ordering Logic
        if (selector.orderBy) {
            const field = selector.orderBy;
            const direction = selector.direction || 'asc';
            results.sort((a, b) => {
                const valA = (a.tags && a.tags[field] !== undefined) ? a.tags[field] : a[field];
                const valB = (b.tags && b.tags[field] !== undefined) ? b.tags[field] : b[field];
                if (valA < valB) return direction === 'asc' ? -1 : 1;
                if (valA > valB) return direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return results;
    }

    /**
     * Checks if an entity matches a selector object.
     */
    static match(entity, selector) {
        if (!selector || Object.keys(selector).length === 0) return false;
        
        // 1. Kind Match
        if (selector.kind && entity.kind !== selector.kind) return false;
        
        // 2. Type Match
        const type = entity.spec?.type || entity.type;
        if (selector.type && type !== selector.type) return false;
        
        // 3. Tag Match
        if (selector.tags) {
            for (const [key, value] of Object.entries(selector.tags)) {
                if (value === true || value === undefined || value === null) {
                    if (!entity.tags || !(key in entity.tags)) return false;
                } else {
                    if (!entity.tags || entity.tags[key] !== value) return false;
                }
            }
        }
        
        return true;
    }

    /**
     * Resolves a single terminal (src/dst) based on policy.
     * v1.2.0: Strictly Name-Sovereign for L1 Intent strings.
     */
    static resolveTerminal(selector, pool) {
        if (!selector) return null;

        if (typeof selector === 'string') {
            // 1. Semantic Name Match (Primary)
            const byName = pool.find(e => e.name === selector);
            if (byName) return byName.id;

            // 2. Direct ID Match (Fallback for internal system-ids)
            const byId = pool.find(e => e.id === selector);
            if (byId) return byId.id;

            return selector; // Fallback to raw string
        }
        
        const matches = this.select(selector, pool);
        if (matches.length === 0) return null;
        return matches[0].id;
    }
}

export default L2Selector;
