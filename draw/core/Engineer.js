/*
Engineer.js - L2 REALIZER EDITION
Responsibility: Realize the L2 Geometric Model into the L3 Physical Painter.
*/

import painterFactory from '../painter/Painter.js';
import l2Model from './L2Model.js';
import Blueprints from '../shared/Blueprints.js';

const painter = painterFactory('canvas');

class Engineer {
    constructor() {
        console.log('INIT new { ENGINEER: L2-REALIZER }');
        this.painter = painter;
        
		this.groups = {
			nodes: document.getElementById('nodes'),
			zones: document.getElementById('zones'),
			groups: document.getElementById('groups'),
			links: document.getElementById('links'),
			grid: document.getElementById('grid'),
			anchors: document.getElementById('grid')
		};

        Object.keys(this.groups).forEach(key => {
            if (!this.groups[key]) {
                console.warn(`[ ENGINEER ] CRITICAL: Group [ ${key} ] not found in DOM!`);
            }
        });
    }

    /**
     * Targeted Realization: Update or Create a single entity in the L3 substrate.
     * @param {string} kind - anchors, zones, groups, links, nodes
     * @param {Object} item - Resolved L2 entity
     */
    upsertEntity(kind, item) {
        // console.log(`[ ENGINEER ] Upserting ${kind}: ${item.id}`);
        
        // 1. Update Shadow Model
        l2Model.upsert(kind, item);

        // 2. Realize to DOM
        const element = document.getElementById(item.id);
        
        if (element) {
            // Update existing
            switch (kind) {
                case 'anchors':
                    painter.updateIcon(item.id, { cx: item.x, cy: item.y });
                    break;
                case 'zones':
                case 'groups':
                    painter.updateRect(item.id, {
                        class: item.class,
                        x: item.x, y: item.y,
                        width: item.width, height: item.height,
                        style: item.style
                    });
                    break;
                case 'links':
                    painter.updateLine(item.id, {
                        class: item.class,
                        pathLength: item.pathLength,
                        'stroke-dasharray': item['stroke-dasharray'],
                        'stroke-dashoffset': item['stroke-dashoffset'],
                        x1: item.x1, y1: item.y1,
                        x2: item.x2, y2: item.y2,
                        style: item.style
                    });
                    break;
                case 'routes':
                    painter.update(item.id, {
                        class: item.class,
                        pathLength: item.pathLength,
                        'stroke-dasharray': item['stroke-dasharray'],
                        'stroke-dashoffset': item['stroke-dashoffset'],
                        d: item.d,
                        style: item.style
                    });
                    break;
                case 'nodes':
                    painter.updateIcon(item.id, {
                        x: item.x, y: item.y,
                        style: item.style,
                        class: item.class
                    });
                    
                    // Update or Create sibling label
                    if (item.label) {
                        const existingLabel = document.getElementById(item.label.id);
                        if (existingLabel) {
                            painter.assignAttr(existingLabel, { 
                                x: item.label.x, 
                                y: item.label.y,
                                style: item.label.style
                            });
                            existingLabel.textContent = item.label.text;
                        } else {
                            this.createLabel(item.label);
                        }
                    } else {
                        painter.delete(`${item.id}-label`);
                    }
                    break;
            }
        } else {
            // Create new
            switch (kind) {
                case 'anchors':
                    painter.createCircle(item.id, {
                        class: `anchor anchor-l${item.depth || 0}`,
                        r: 4, cx: item.x, cy: item.y
                    }, 'grid');
                    break;
                case 'zones':
                    painter.createRect(item.id, {
                        class: item.class || 'zone',
                        x: item.x, y: item.y,
                        width: item.width, height: item.height,
                        style: item.style
                    }, 'zones');
                    break;
                case 'groups':
                    painter.createRect(item.id, {
                        class: item.class || 'group',
                        x: item.x, y: item.y,
                        width: item.width, height: item.height,
                        style: item.style
                    }, 'groups');
                    break;
                case 'links':
                    painter.createLine(item.id, {
                        class: item.class || 'link',
                        pathLength: item.pathLength,
                        'stroke-dasharray': item['stroke-dasharray'],
                        'stroke-dashoffset': item['stroke-dashoffset'],
                        x1: item.x1, y1: item.y1,
                        x2: item.x2, y2: item.y2,
                        style: item.style
                    }, 'links');
                    break;
                case 'routes':
                    painter.createPath(item.id, {
                        class: item.class || 'link',
                        pathLength: item.pathLength,
                        'stroke-dasharray': item['stroke-dasharray'],
                        'stroke-dashoffset': item['stroke-dashoffset'],
                        d: item.d,
                        style: item.style
                    }, 'links');
                    break;
                case 'nodes':
                    painter.createIcon(item.id, {
                        type: item.type,
                        templateId: item.templateId,
                        class: item.class || 'icon',
                        x: item.x, y: item.y,
                        style: item.style
                    }, 'nodes');

                    if (item.label) {
                        this.createLabel(item.label);
                    }
                    
                    if (item.debug) {
                        item.debug.forEach((d, di) => {
                            painter.createCircle(`${item.id}-debug-${di}-p1`, { cx: d.p1.x, cy: d.p1.y, r: 6, class: 'handle-debug' }, 'nodes');
                            painter.createCircle(`${item.id}-debug-${di}-p2`, { cx: d.p2.x, cy: d.p2.y, r: 6, class: 'handle-debug' }, 'nodes');
                        });
                    }
                    break;
            }
        }
    }

    createLabel(spec) {
        const labelEl = painter.renderShape('text', {
            id: spec.id,
            x: spec.x, 
            y: spec.y,
            text: spec.text,
            class: spec.class,
            style: spec.style
        });
        if (this.groups.nodes) {
            this.groups.nodes.appendChild(labelEl);
        }
    }

    /**
     * Full Refresh: Re-render the entire L3 substrate from the L2 Model.
     */
    refresh() {
        console.log('[ ENGINEER ] Refreshing L3 from L2 Model...');
        
        // Clear current view
        this.clear();

        // 0. Hydrate Templates
        const templates = l2Model.getTemplates();
        if (templates) {
            painter.hydrateTemplates(templates);
        }

        // Sequential render using upsert
        l2Model.get('anchors').forEach(a => this.upsertEntity('anchors', a));
        l2Model.get('zones').forEach(z => this.upsertEntity('zones', z));
        l2Model.get('groups').forEach(g => this.upsertEntity('groups', g));
        l2Model.get('links').forEach(l => this.upsertEntity('links', l));
        l2Model.get('routes').forEach(r => this.upsertEntity('routes', r));
        l2Model.get('nodes').forEach(n => this.upsertEntity('nodes', n));
    }

    clear() {
        Object.values(this.groups).forEach(group => {
            if (group) group.innerHTML = '';
        });
    }

    deleteEntity(id) {
        l2Model.delete(id);
        painter.delete(id);
        // Also delete label if exists
        painter.delete(`${id}-label`);
    }
}

const createInstance = () => {
    return new Engineer();
};

export default createInstance;
