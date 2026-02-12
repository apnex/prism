/*
L3Stylist.js
Layer 3.3: Visual Settlement.
Responsibility: Resolves agnostic variables and merges sovereign property sets.
v2.1.0: De-Coupled Logic (Zero Static Imports).
*/

import L3Integrity from './L3Integrity.js';
import L2Selector from './L2Selector.js';

class L3Stylist {
    constructor() {
        this.styles = {}; // Fingerprint -> PropertyObject
        this.vars = {};   // Key -> Value
        
        // Configuration: Tags that are automatically promoted to variables
        this.PROMOTABLE_TAGS = ['status', 'health', 'priority', 'fidelity', 'role', 'domain'];
    }

    /**
     * Resolves variables and styles for the provided geometry.
     * @param {Object} l1state - Semantic Intent
     * @param {Object} l2ir - Symbolic IR
     * @param {Object} geometry - Spatial IR
     * @param {Object} genesis - Optional baseline data { vars, styles }
     */
    resolve(l1state, l2ir, geometry, genesis = {}) {
        // 0. Initialize registries with Genesis state (Injected)
        this.styles = Object.assign({}, genesis.styles || {});
        this.vars = Object.assign({}, genesis.vars || {});

        // 1. Resolve Global Variables (Promotion)
        this.resolveVars(l1state, l2ir);

        // 2. Resolve Entity Styles (3-Tier Cascade)
        const kinds = ['nodes', 'links', 'routes', 'zones', 'groups', 'cells', 'layouts'];
        kinds.forEach(kind => {
            if (geometry[kind]) {
                this.resolveEntityStyles(kind, geometry[kind], l1state, l2ir);
            }
        });

        return {
            vars: this.vars,
            styles: this.styles
        };
    }

    /**
     * PASS 1: VARIABLE RESOLUTION
     * Maps Global style 'vars' and entity tags into the sovereign $vars registry.
     */
    resolveVars(l1state, l2ir) {
        const styles = l1state.style || [];
        
        // 1.1 Ingest explicit 'vars' from all Style entities
        styles.forEach(s => {
            const spec = s.spec || {};
            const vars = spec.vars || spec.props || {}; // Fallback for transition
            Object.entries(vars).forEach(([key, val]) => {
                this.vars[this.toSovereignKey(key)] = this.toSovereignValue(val);
            });
        });

        // 1.2 Tag Promotion (Entity-driven variables)
        const allEntities = [
            ...(l1state.node || []),
            ...(l1state.link || []),
            ...(l1state.layout || []),
            ...(l1state.zone || []),
            ...(l1state.group || []),
            ...(l1state.route || [])
        ];

        allEntities.forEach(entity => {
            if (entity.tags) {
                Object.entries(entity.tags).forEach(([tag, value]) => {
                    if (this.PROMOTABLE_TAGS.includes(tag)) {
                        const varName = `${tag}-${value}`;
                        if (!this.vars[varName]) {
                            this.vars[varName] = value;
                        }
                    }
                });
            }
        });
    }

    /**
     * PASS 2: SOVEREIGN CASCADE
     * 1. L2 Blueprint Defaults
     * 2. L1 Class Entities (Dynamic Bindings)
     * 3. L1 Entity Styles (Explicit Overrides)
     */
    resolveEntityStyles(kind, entities, l1state, l2ir) {
        const entityKind = kind.slice(0, -1);
        const l1Entities = l1state[entityKind] || [];
        const l1Styles = l1state.style || [];
        const l1Classes = l1state.class || [];

        entities.forEach(entity => {
            const l1Entity = l1Entities.find(e => e.id === entity.id) || {};
            const l2Entity = (l2ir[kind] && l2ir[kind][entity.id]) ? l2ir[kind][entity.id] : {};
            const type = l1Entity.spec?.type || l1Entity.type || entity.type;
            const templates = l2ir.templates || {};
            const template = templates[type] || {};
            
            const propertySet = {};
            const styleRefs = [entityKind]; // Start with base kind class
            if (type) styleRefs.push(type);

            // Tier 1: L2 Blueprint Defaults
            if (template.defaultProps) {
                Object.assign(propertySet, template.defaultProps);
            }

            // Tier 2: L1 Class Bindings (Selector Match)
            l1Classes.forEach(cls => {
                const match = cls.spec?.match || {};
                const isMatch = L2Selector.match(l1Entity, match);
                if (isMatch) {
                    // Apply class props
                    if (cls.spec.props) Object.assign(propertySet, cls.spec.props);
                    // Add class-specific style references
                    if (cls.spec.apply) {
                        cls.spec.apply.forEach(styleId => {
                            const sObj = l1Styles.find(s => s.id === styleId);
                            if (sObj?.spec?.props) Object.assign(propertySet, sObj.spec.props);
                            styleRefs.push(styleId);
                        });
                    }
                    styleRefs.push(cls.id);
                }
            });

            // Tier 3: L1 Entity Explicit Styles
            const entityStyles = l1Entity.styles || [];
            entityStyles.forEach(styleId => {
                const sObj = l1Styles.find(s => s.id === styleId);
                if (sObj?.spec?.props) {
                    Object.assign(propertySet, sObj.spec.props);
                    styleRefs.push(styleId);
                }
            });

            // Ad-hoc 'props' block on the entity (highest priority)
            if (l1Entity.props) {
                Object.assign(propertySet, l1Entity.props);
            }

            // Fingerprinting & Registry Entry
            if (Object.keys(propertySet).length > 0) {
                // Ground Variable References
                const groundedProps = {};
                Object.entries(propertySet).forEach(([k, v]) => {
                    groundedProps[this.toSovereignKey(k)] = this.toSovereignValue(v);
                });

                const fingerprint = L3Integrity.hash({
                    id: styleRefs[styleRefs.length - 1],
                    props: groundedProps
                });
                const sovereignStyleId = `l3-style-${fingerprint}`;
                
                if (!this.styles[sovereignStyleId]) {
                    this.styles[sovereignStyleId] = groundedProps;
                }
                styleRefs.push(sovereignStyleId);
            }

            entity.styleRefs = styleRefs;
        });
    }

    /**
     * Substrate-Blind Utility: Strips '--' prefix from keys.
     */
    toSovereignKey(key) {
        return key.startsWith('--') ? key.substring(2) : key;
    }

    /**
     * Substrate-Blind Utility: Converts '--' refs to '$' refs.
     */
    toSovereignValue(val) {
        if (typeof val === 'string' && val.startsWith('--')) {
            return `$${val.substring(2)}`;
        }
        return val;
    }
}

export default L3Stylist;
