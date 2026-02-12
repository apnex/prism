/*
L3Integrity.js
The Deterministic Integrity Engine for the OIS.
Responsibility: Environment-agnostic hashing and Sovereign Serialization.
v1.0.0: Integer-Grounding & Key-Sorting.
*/

class L3Integrity {
    /**
     * Produces a deterministic 32-bit hex hash.
     * Uses Math.imul for cross-engine mathematical symmetry.
     */
    static hash(obj, exclude = []) {
        const canonical = this.canonicalize(obj, exclude);
        const str = JSON.stringify(canonical);
        
        let hash = 5381;
        for (let i = 0; i < str.length; i++) {
            hash = (Math.imul(hash, 33) ^ str.charCodeAt(i)) >>> 0;
        }
        return hash.toString(16).padStart(8, '0');
    }

    /**
     * SovereignStringify: Recursive key-sorting and float-grounding.
     */
    static canonicalize(obj, exclude = []) {
        if (obj === null || typeof obj !== 'object') {
            // Integer Grounding Law: All numbers entering the IR are rounded to whole integers.
            if (typeof obj === 'number') {
                return Math.round(obj);
            }
            return obj;
        }

        if (Array.isArray(obj)) {
            return obj.map(item => this.canonicalize(item, exclude));
        }

        // Key Sorting & Filtering
        return Object.keys(obj)
            .sort()
            .reduce((acc, key) => {
                if (!exclude.includes(key)) {
                    acc[key] = this.canonicalize(obj[key], exclude);
                }
                return acc;
            }, {});
    }

    static compare(h1, h2) {
        return h1 === h2;
    }
}

export default L3Integrity;
