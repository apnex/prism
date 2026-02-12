/*
lab/prism/model/core/IdentityEngine.js
Sovereign Logic Kernel for Identity Lifecycle Management.
Responsibility: Centralized generation, validation, and conflict resolution for system IDs.
v1.0.0: Initial Realization.
*/

class IdentityEngine {
    constructor(model) {
        this.model = model;
        this.prefixes = {
            node: 'node-',
            link: 'link-',
            layout: 'layout-',
            zone: 'zone-',
            group: 'group-',
            style: 'style-',
            route: 'route-',
            path: 'path-'
        };
    }

    /**
     * Generates a globally unique, prefix-aware system ID.
     */
    generate(kind) {
        const prefix = this.prefixes[kind] || 'entity-';
        let id;
        let collision = true;

        // Conflict Resolution Loop
        while (collision) {
            id = prefix + this._newHex(6);
            collision = this._exists(kind, id);
        }

        return id;
    }

    /**
     * Validates if a string follows the system ID pattern.
     */
    isSystemId(str) {
        if (typeof str !== 'string') return false;
        const pattern = /^[a-z]+-[a-f0-9]{6}$/;
        return pattern.test(str);
    }

    _newHex(len) {
        return Math.floor(Math.random() * Math.pow(16, len))
            .toString(16)
            .padStart(len, '0');
    }

    _exists(kind, id) {
        const factory = this.model.entity[kind];
        if (!factory) return false;
        return !!factory.state[id];
    }
}

export default IdentityEngine;
