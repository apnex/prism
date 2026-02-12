/* MODEL
-- Model has no external dependencies or inheritance
*/

import L2Selector from '../../shared/kernel/L2Selector.js';
import DeltaEngine from './DeltaEngine.js';
import IdentityEngine from './IdentityEngine.js';

// main class
class Model {
	constructor(options = {}) {
		console.log('INIT new { MODEL }');
		this.entity = {};
        this.delta = new DeltaEngine(this);
        this.id = new IdentityEngine(this);
	}
	create(entity, factory, options = {}) {
		this.entity[entity] = factory;

		// embed this model as root for comms between factories
		this.entity[entity].root = this;
	}
	list() {
		return Object.keys(this.entity);
	}
	get(entity) {
		if(this.entity[entity]) {
			return this.entity[entity].get();
		}
	}

    find(kind, id) {
        if (!this.entity[kind]) return null;
        return this.entity[kind].state[id];
    }

    /**
     * Resolves an identifier to a concrete entity ID.
     * Matches against 'id' first, then 'name'.
     */
    resolve(kind, identifier) {
        if (!this.entity[kind]) return null;
        const factory = this.entity[kind];
        
        // 1. Check ID (Sovereign)
        if (factory.state[identifier]) return identifier;

        // 2. Check Name (Semantic)
        const entity = Object.values(factory.state).find(e => e.name === identifier);
        return entity ? entity.id : null;
    }

	exportModel() {
		let myModel = {};
		Object.keys(this.entity).forEach((kind) => {
			myModel[kind] = this.entity[kind].get();
		});
		return myModel;
	}
	clear() {
		console.log('[ MODEL ] Clearing all entities...');
		Object.keys(this.entity).forEach((kind) => {
			const factory = this.entity[kind];
            const ids = Object.keys(factory.state);
            console.log(` - Clearing ${ids.length} items from ${kind} factory.`);
			ids.forEach(id => {
                if (id.startsWith('style-')) {
                    console.log(`   ⇶ Skipping system style: ${id}`);
                    return;
                }
				factory.delete(id);
			});
		});
	}

	/**
	 * Sovereign Subtractive Metabolism
	 * Supports recursive deletion across the H-plane (Hierarchy).
	 */
	deleteEntity(kind, id, recursive = false) {
		if (!this.entity[kind]) return false;

		if (recursive && kind === 'layout') {
			const layout = this.entity.layout.state[id];
			if (layout) {
				console.log(`[ MODEL ] Recursive Delete initiated for layout: ${id}`);
				
				// Get pool of all nodes for selector resolution
				const allNodes = this.get('node');

				// 1. Recursive member deletion
				if (layout.members) {
					[...layout.members].forEach(m => {
						if (typeof m === 'string') {
							// Explicit ID
							if (m.startsWith('layout-')) {
								this.deleteEntity('layout', m, true);
							} else {
								this.deleteEntity('node', m, false);
							}
						} else if (typeof m === 'object' && m !== null) {
							// Semantic Selector
							const matches = L2Selector.select(m, allNodes);
							matches.forEach(node => {
								this.deleteEntity('node', node.id, false);
							});
						}
					});
				}
				// 2. Associated Zone deletion
				Object.values(this.entity.zone.state).forEach(zone => {
					if (zone.layout === id) {
						this.entity.zone.delete(zone.id);
					}
				});
			}
		}

		return this.entity[kind].delete(id);
	}

	/**
	 * Full System Load (Destructive)
	 */
	load(data) {
		console.log('[ MODEL ] Destructive Load Initiated...');
		this.clear();
        const changeSet = this.delta.plan(data);
		return this.delta.execute(changeSet);
	}

	/**
	 * System Import (Additive)
	 * Merges or updates the manifest into the existing model.
	 */
	import(data) {
		console.log('[ MODEL ] Additive Import Initiated...');
        const changeSet = this.delta.plan(data);
		return this.delta.execute(changeSet);
	}

    /**
     * Dry-run Plan
     */
    plan(data) {
        return this.delta.plan(data);
    }

	/**
	 * Private Hydration Engine
	 */
	_hydrate(data, merge = false) {
		const order = ['style', 'class', 'node', 'layout', 'link', 'zone', 'group', 'route'];
		order.forEach(kind => {
			if (data[kind] && this.entity[kind]) {
				console.log(` - Hydrating ${kind} factory...`);
				data[kind].forEach(spec => this._processEntity(kind, spec, merge));
			}
		});
		console.log('[ MODEL ] Hydration Complete.');
	}

    /**
     * Internal atomic processing for a single entity spec.
     */
    _processEntity(kind, spec, merge) {
        if (!spec || !this.entity[kind]) return;
        
        // v2.0: ID-Blind Ingestion
        // We explicitly ignore user-provided IDs unless it's a known system style
        const providedId = spec.id;
        const isSystemStyle = providedId && providedId.startsWith('style-');
        const targetId = isSystemStyle ? providedId : this.resolve(kind, spec.name);
        
        if (merge && targetId && this.entity[kind].state[targetId]) {
            this.entity[kind].update(targetId, spec);
        } else {
            // Request fresh identity from engine
            const freshId = isSystemStyle ? providedId : this.id.generate(kind);
            this.entity[kind].create(spec, { overrideId: freshId });
        }
    }
}
export default Model;
