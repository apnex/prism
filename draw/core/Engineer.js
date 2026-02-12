/*
Engineer.js - L3 REALIZER EDITION
Responsibility: Realize the L3 Spatial Model into the L4 Physical Painter.
v5.2: Deferred DOM Binding.
*/

import painterFactory from '../painter/Painter.js';
import l3Model from './L3Model.js';

const painter = painterFactory('container');

class Engineer {
    constructor(network) {
        console.log('INIT new { ENGINEER: L3-REALIZER }');
        this.painter = painter;
        this.network = network;
        this.sweepSuppressed = false;
        this.groups = null;
    }

    initGroups() {
        if (this.groups) return;
        const ids = ['nodes', 'zones', 'groups', 'links', 'layouts'];
        this.groups = {};
        ids.forEach(id => {
            this.groups[id] = document.getElementById(id);
        });
    }

    /**
     * Targeted Realization: Update or Create a single entity in the L4 substrate.
     */
    upsertEntity(kind, item) {
        this.initGroups();

        // 1. Realize to DOM
        if (kind === 'vars') {
            l3Model.state.vars = item;
            painter.upsertVars(item);
            return;
        }

        // 2. Update Shadow Model
        l3Model.upsert(kind, item);

        if (kind === 'style') {
            const spec = item.spec || {};
            if (item.id === 'style-global') {
                if (spec.css) painter.ingestCSS(spec.css);
                if (spec.defs) painter.hydrateRegistry(spec.defs);
                if (spec.props) painter.upsertVars(this.toSovereignVars(spec.props));
                painter.commit();
                return;
            }
            const selector = `.${item.id}`;
            painter.upsertStyleRule(selector, spec.props || spec);
            return;
        }

        const element = document.getElementById(item.id);
        
        // Prepare Attributes
        const attr = Object.assign({}, item);
        if (item.styleRefs) attr.class = item.styleRefs.join(' ');

        if (element) {
            switch (kind) {
                case 'cells':
                    attr.cx = item.x;
                    attr.cy = item.y;
                    painter.updateCircle(item.id, attr);
                    break;
                case 'zones':
                case 'groups':
                    painter.updateRect(item.id, attr);
                    break;
                case 'links':
                    painter.updateLine(item.id, attr);
                    break;
                case 'routes':
                    painter.createPath(item.id, attr, 'links');
                    break;
                case 'nodes':
                    painter.updateIcon(item.id, attr);
                    break;
            }
        } else {
            switch (kind) {
                case 'cells':
                    painter.createCircle(item.id, Object.assign({ r: 5, cx: item.x, cy: item.y }, attr), 'layouts');
                    break;
                case 'zones':
                    painter.createRect(item.id, attr, 'zones');
                    break;
                case 'groups':
                    painter.createRect(item.id, attr, 'groups');
                    break;
                case 'links':
                    painter.createLine(item.id, attr, 'links');
                    break;
                case 'routes':
                    painter.createPath(item.id, attr, 'links');
                    break;
                case 'nodes':
                    painter.createIcon(item.id, attr, 'nodes');
                    break;
            }
        }
    }

    refresh() {
        console.log('[ ENGINEER ] Refreshing L4 from L3 Model...');
        this.clear();
        l3Model.get('styles').forEach(s => this.upsertEntity('style', s));
        const templates = l3Model.getTemplates();
        if (templates) painter.hydrateTemplates(templates);
        l3Model.get('cells').forEach(c => this.upsertEntity('cells', c));
        l3Model.get('zones').forEach(z => this.upsertEntity('zones', z));
        l3Model.get('groups').forEach(g => this.upsertEntity('groups', g));
        l3Model.get('links').forEach(l => this.upsertEntity('links', l));
        l3Model.get('routes').forEach(r => this.upsertEntity('routes', r));
        l3Model.get('nodes').forEach(n => this.upsertEntity('nodes', n));
    }

    clear() {
        this.initGroups();
        Object.values(this.groups).forEach(group => { if (group) group.innerHTML = ''; });
    }

    toSovereignVars(props = {}) {
        const vars = {};
        Object.entries(props).forEach(([key, val]) => {
            const cleanKey = key.startsWith('--') ? key.substring(2) : key;
            vars[cleanKey] = val;
        });
        return vars;
    }

    deleteEntity(id) {
        l3Model.delete(id);
        painter.delete(id);
        // Secondary Suffix Pruning (Safety)
        painter.delete(`${id}-label`);
        painter.delete(`${id}--icon`);
        painter.delete(`${id}--label`);
        painter.delete(`${id}--path`);
        
        if (!this.sweepSuppressed) {
            this.sweepCSSOM();
            this.sweepSuppressed = true;
            setTimeout(() => { this.sweepSuppressed = false; }, 5000);
        }
    }

    sweepCSSOM() {
        const activeStyles = new Set();
        
        // 1. Collect all active styleRefs from the complete Geometry
        const geoKinds = ['nodes', 'links', 'routes', 'zones', 'groups', 'cells'];
        geoKinds.forEach(kind => {
            const entities = l3Model.get(kind);
            entities.forEach(entity => {
                if (entity.styleRefs) {
                    entity.styleRefs.forEach(ref => activeStyles.add(`.${ref}`));
                }
            });
        });

        // 2. Purge orphaned fingerprinted styles
        // We ONLY target fingerprinted styles (l3-style-) or known blueprints (style-)
        // Foundations are protected by Painter.inalienable
        let purgedCount = 0;
        const registrySelectors = Array.from(painter.registry.keys());
        
        registrySelectors.forEach(selector => {
            if (activeStyles.has(selector)) return;
            
            // Only purge transient styles
            if (selector.startsWith('.l3-style-') || selector.startsWith('.style-')) {
                purgedCount++;
                painter.removeStyleRule(selector);
            }
        });
        
        if (this.network) {
            this.network.send('log', `[ ENGINEER ] Sweep: Active=${activeStyles.size}, Purged=${purgedCount}, Registry=${painter.registry.size}`);
        }
        
        painter.commit();
    }
}

const createInstance = (network) => { return new Engineer(network); };
export default createInstance;
