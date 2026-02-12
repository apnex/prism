/*
lab/prism/model/core/DeltaEngine.js
Sovereign Logic Kernel for State Transitions.
Responsibility: Reason about changes (Plan) and apply them (Execute).
v1.3.0: High-Intelligence Dehydration (Manifest-Driven Purge).
*/

import L1Janitor from '../../shared/kernel/L1Janitor.js';

class DeltaEngine {
    constructor(model) {
        this.model = model;
        this.executionOrder = ['style', 'node', 'layout', 'link', 'zone', 'group', 'route'];
        // Deletion must happen in reverse order to respect dependencies
        this.deletionOrder = [...this.executionOrder].reverse();
    }

    /**
     * Phase 1: PLAN (Hydration)
     */
    plan(manifest) {
        const changeSet = {
            summary: { created: 0, configured: 0, unchanged: 0, deleted: 0 },
            actions: []
        };

        const flatManifest = Array.isArray(manifest) ? manifest : this._flattenKeyedManifest(manifest);

        flatManifest.forEach(intent => {
            const kind = intent.kind;
            
            // Ingestion Pillar: Centralized Hydration & Validation
            L1Janitor.process(kind, intent);

            const factory = this.model.entity[kind];
            if (!factory) return;

            const resolvedId = this.model.resolve(kind, intent.name || intent.id);
            const current = resolvedId ? factory.state[resolvedId] : null;

            if (!current) {
                // OP: CREATE
                changeSet.actions.push({ op: 'CREATE', kind, name: intent.name, intent });
                changeSet.summary.created++;
            } else {
                // OP: COMPARE
                const shadow = this._createShadow(factory, intent, resolvedId);
                const diff = this._diff(current, shadow);
                
                if (Object.keys(diff).length > 0) {
                    changeSet.actions.push({ op: 'CONFIGURE', kind, name: intent.name || current.name, id: resolvedId, diff, intent });
                    changeSet.summary.configured++;
                } else {
                    changeSet.actions.push({ op: 'UNCHANGED', kind, name: intent.name || current.name, id: resolvedId });
                    changeSet.summary.unchanged++;
                }
            }
        });

        return changeSet;
    }

    /**
     * Phase 1.5: PLAN (Dehydration)
     * Identifies entities to be removed based on a manifest.
     */
    planDeletion(manifest, recursive = false) {
        const changeSet = {
            summary: { created: 0, configured: 0, unchanged: 0, deleted: 0 },
            actions: []
        };

        const flatManifest = Array.isArray(manifest) ? manifest : this._flattenKeyedManifest(manifest);

        flatManifest.forEach(intent => {
            const kind = intent.kind;
            const identifier = intent.name || intent.id;
            const resolvedId = this.model.resolve(kind, identifier);

            if (resolvedId) {
                // Check if already in plan (to prevent redundant work)
                if (changeSet.actions.find(a => a.id === resolvedId && a.kind === kind)) return;

                changeSet.actions.push({ op: 'PURGE', kind, name: identifier, id: resolvedId, recursive });
                changeSet.summary.deleted++;

                // H-Plane Recursion: If it's a layout, identify children
                if (recursive && kind === 'layout') {
                    const layout = this.model.entity.layout.state[resolvedId];
                    if (layout && layout.members) {
                        layout.members.forEach(m => {
                            // Determine kind and ID of member
                            let mKind = null;
                            let mId = null;
                            
                            if (typeof m === 'string') {
                                // Resolve name to ID
                                mId = this.model.resolve('layout', m);
                                if (mId) mKind = 'layout';
                                else {
                                    mId = this.model.resolve('node', m);
                                    if (mId) mKind = 'node';
                                }
                            } else if (typeof m === 'object' && m !== null) {
                                // Handle semantic selectors
                                const pool = Object.values(this.model.entity.node.state);
                                const matches = this.model.entity.node.root.entity.node.root.id ? [] : []; // Placeholder
                                // Actually, selectors are complex, but let's at least handle basic names for now
                                // or better: use L2Selector if available
                            }

                            if (mKind && mId) {
                                // Recursively add to the plan
                                const subPlan = this.planDeletion([{ kind: mKind, id: mId }], true);
                                changeSet.actions.push(...subPlan.actions);
                            }
                        });
                    }
                }
            }
        });

        // Deduplicate actions by ID and Kind
        const uniqueActions = [];
        const seen = new Set();
        changeSet.actions.forEach(a => {
            const key = `${a.kind}:${a.id}`;
            if (!seen.has(key)) {
                seen.add(key);
                uniqueActions.push(a);
            }
        });
        changeSet.actions = uniqueActions;
        changeSet.summary.deleted = uniqueActions.length;

        return changeSet;
    }

    /**
     * Phase 2: EXECUTE
     */
    execute(changeSet) {
        const report = [];
        const actionsByKind = {};
        changeSet.actions.forEach(a => {
            if (!actionsByKind[a.kind]) actionsByKind[a.kind] = [];
            actionsByKind[a.kind].push(a);
        });

        // Use appropriate order based on operations
        const order = changeSet.actions.some(a => a.op === 'PURGE') ? this.deletionOrder : this.executionOrder;

        order.forEach(kind => {
            const actions = actionsByKind[kind] || [];
            actions.forEach(action => {
                const factory = this.model.entity[kind];
                let actResult = 'unchanged';
                let finalId = action.id;

                if (action.op === 'CREATE') {
                    finalId = factory.create(action.intent);
                    actResult = 'created';
                } else if (action.op === 'CONFIGURE') {
                    factory.update(action.id, action.intent);
                    actResult = 'configured';
                } else if (action.op === 'PURGE') {
                    // Recursive logic is handled by the plan generation (Step 1.5)
                    this.model.deleteEntity(kind, action.id, false); 
                    actResult = 'deleted';
                }

                report.push({ kind, name: action.name, action: actResult, id: finalId });
            });
        });

        return report;
    }

    _createShadow(factory, intent, id) {
        const shadowFactory = new factory.constructor({ trigger: () => {} });
        shadowFactory.create(intent, { overrideId: id });
        return shadowFactory.state[id];
    }

    _diff(current, shadow) {
        const delta = {};
        const keys = Object.keys(shadow).filter(k => k !== 'id');

        keys.forEach(key => {
            const valShadow = shadow[key];
            const valCurrent = current[key];

            if (JSON.stringify(valShadow) !== JSON.stringify(valCurrent)) {
                delta[key] = valShadow;
            }
        });

        return delta;
    }

    _flattenKeyedManifest(keyed) {
        const flat = [];
        Object.keys(keyed).forEach(kind => {
            if (Array.isArray(keyed[kind])) {
                keyed[kind].forEach(spec => {
                    flat.push({ ...spec, kind });
                });
            }
        });
        return flat;
    }
}

export default DeltaEngine;
