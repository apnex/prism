/*
L1Janitor.js
Sovereign Hydration & Validation Gatekeeper.
Responsibility: Ensure L1 intent is "Ground-Ready" and Substrate-Blind.
v2.0.0: Object-Pure Enforcement (Zero CSS Strings).
*/

class L1Janitor {
    static process(kind, intent) {
        // 1. Substrate-Blind Enforcement (No Physical Contamination)
        this.sanitizeAgnosticProps(intent);

        // 2. Mandatory Field Validation (Soft Warning Mode)
        if (kind === 'node') {
            if (!intent.spec) intent.spec = { type: intent.type || 'waypoint' };
            else if (!intent.spec.type) intent.spec.type = intent.type || 'waypoint';
        }

        if (kind === 'route') {
            if (!intent.spec) intent.spec = { type: 'route' };
            else if (!intent.spec.type) intent.spec.type = 'route';
        }

        if ((kind === 'link' || kind === 'route') && (!intent.src || !intent.dst)) {
            console.warn(`[ JANITOR ] Warning: ${kind} '${intent.name || intent.id}' missing terminals. Disabling entity.`);
            intent.tags = intent.tags || {};
            intent.tags.enable = false;
        }

        // 3. Default Saturation (Hydration)
        if (kind === 'layout') {
            if (!intent.pos) intent.pos = { anchor: 'center' };
            if (!intent.spec) intent.spec = { type: 'grid', gap: 60 };
            else {
                if (!intent.spec.type) intent.spec.type = 'grid';
                if (intent.spec.gap === undefined) intent.spec.gap = 60;
            }

            const spec = intent.spec;
            if (spec.type === 'stack-v') spec.columns = 1;
            if (spec.type === 'stack-h') spec.columns = (intent.members?.length || 1);
        }
        
        if (intent.tags === undefined) {
            intent.tags = { enable: true };
        } else if (intent.tags.enable === undefined) {
            intent.tags.enable = true;
        }

        return intent;
    }

    /**
     * Ensures all property keys are agnostic (no --) and values are non-strings (objects only).
     */
    static sanitizeAgnosticProps(intent) {
        const spec = intent.spec || {};
        const props = spec.props || intent.props || {};
        const vars = spec.vars || intent.vars || {};

        const clean = (obj) => {
            const result = {};
            Object.entries(obj).forEach(([k, v]) => {
                const key = k.startsWith('--') ? k.substring(2) : k;
                if (typeof v === 'string' && v.includes(';')) {
                    console.warn(`[ JANITOR ] Stripped CSS injection from key '${key}': ${v}`);
                    return;
                }
                result[key] = v;
            });
            return result;
        };

        if (spec.props) spec.props = clean(props);
        if (spec.vars) spec.vars = clean(vars);
        
        // Remove legacy string fields
        if (spec.css) {
            console.warn(`[ JANITOR ] Purged legacy 'css' string from ${intent.kind}:${intent.id}`);
            delete spec.css;
        }
    }
}

export default L1Janitor;
