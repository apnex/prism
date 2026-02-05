/*
Resolver.js
Shared Geometric Resolver for PRISM.
Responsibility: Transform L1 Semantic Model into L2/L3 Spatial IR.
Stateless and decoupled from physical realization (SVG/DOM).
*/

import Blueprints from './Blueprints.js';
import Animations from './Animations.js';

class Resolver {
    constructor(config = {}) {
        this.config = Object.assign({
            viewport: { w: 1920, h: 1080 },
            gridScale: 60,
            metabolism: 1.0 // Global speed multiplier
        }, config);
    }

    /**
     * PASS 1: RESOLVE (L1 -> L2/L3)
     * Transforms raw model entities into geometric coordinates and symbolic templates.
     * @param {Object} model - The L1 Model instance or state dump.
     * @returns {Object} resolvedState - Geometric IR.
     */
    resolve(model) {
        console.log('[ RESOLVER ] Resolving Spatial IR...');
        const state = {
            templates: {},
            nodes: [],
            links: [],
            zones: [],
            groups: [],
            anchors: []
        };

        const getEntities = (kind) => (typeof model.get === 'function') ? model.get(kind) : (model[kind] || []);

        const layouts = getEntities('layout');
        const nodes = getEntities('node');
        const links = getEntities('link');
        const zones = getEntities('zone');
        const groups = getEntities('group');

        const layoutOverrides = {};
        const cellRegistry = {}; 
        const resolvedNodes = {}; 

        // Time of Birth Tracking
        let currentPulse = 0;
        const stagger = 0.05 * this.config.metabolism; // 50ms base stagger

        // 1. Identify Root Layouts
        const allMembers = new Set();
        layouts.forEach(l => {
            if (l.members) {
                l.members.forEach(m => {
                    if (m) allMembers.add(m);
                });
            }
        });
        
        const roots = layouts.filter(l => !allMembers.has(l.id));

        // 2. Recursively resolve layouts
        roots.forEach(root => {
            this.resolveLayoutRecursive(root, { x: 0, y: 0 }, layouts, layoutOverrides, state.anchors, 0, cellRegistry);
        });

        // 3. Resolve Zones
        zones.forEach((zone, i) => {
            let box = null;
            try {
                if (zone.layout && cellRegistry[zone.layout]) {
                    const layout = layouts.find(l => l.id === zone.layout);
                    const gap = layout && layout.config && layout.config.gap ? layout.config.gap : this.config.gridScale;
                    const dynamicPadding = gap / 2;
                    const targetCells = zone.cells || [];
                    const points = targetCells.map(idx => cellRegistry[zone.layout][idx]).filter(p => p !== undefined);
                    
                    if (points.length > 0) {
                        const minX = Math.min(...points.map(p => p.x)) - dynamicPadding;
                        const minY = Math.min(...points.map(p => p.y)) - dynamicPadding;
                        const maxX = Math.max(...points.map(p => p.x)) + dynamicPadding;
                        const maxY = Math.max(...points.map(p => p.y)) + dynamicPadding;
                        box = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
                    }
                } 
                if (!box && zone.pos1 && zone.pos2 && zone.pos1.y !== undefined && zone.pos2.y !== undefined) {
                    box = this.resolveBox(zone.pos1, zone.pos2);
                }

                if (box) {
                    const centerX = box.x + (box.width / 2);
                    const centerY = box.y + (box.height / 2);
                    state.zones.push({
                        id: zone.id,
                        type: zone.type,
                        x: box.x, y: box.y, width: box.width, height: box.height,
                        class: zone.class || (zone.tags && zone.tags.label === 'DMZ' ? 'zoneActive' : 'zone'),
                        style: { 
                            'animation': `fade-pop ${0.5 * this.config.metabolism}s ease-out both`,
                            'animation-delay': `${(currentPulse + (i * stagger))}s`,
                            'transform-origin': `${centerX}px ${centerY}px`
                        }
                    });
                }
            } catch (e) {
                console.warn(`[ RESOLVER ] Failed to resolve zone ${zone.id}:`, e.message);
            }
        });
        currentPulse += 0.2 * this.config.metabolism;

        // 4. Resolve Nodes & Extract Templates
        nodes.forEach((node, i) => {
            const pos = layoutOverrides[node.id] || node.pos;
            const type = node.type;
            const templateId = type; 
            if (Blueprints[type] && !state.templates[type]) {
                state.templates[type] = Blueprints[type];
            }

            // Style Resolution (Kinetic Pulse Hardening V3)
            const style = {
                '--icon-color': '',
                '--status-color': ''
            };
            
            if (node.tags) {
                if (node.tags.color) style['--icon-color'] = node.tags.color;
                if (node.tags.state === 'error') style['--status-color'] = '#f44336';
                if (node.tags.state === 'ok') style['--status-color'] = '#4caf50';
            }
            
            // Apply Kinetic Entrance
            style['animation'] = `fade-in ${0.4 * this.config.metabolism}s ease-out both`;
            style['animation-delay'] = `${(currentPulse + (i * stagger))}s`;

            let cssClass = node.class || 'icon';
            if (node.tags && node.tags.button) cssClass = 'icon button';
            if (node.tags && node.tags.dock) cssClass = 'icon dock';

            const resolvedNode = {
                id: node.id, type, templateId, x: pos.x, y: pos.y,
                class: cssClass, style, tags: node.tags || {}
            };

            // 4.1 Resolve Node Label (as sovereign IR object)
            if (node.tags && node.tags.label) {
                resolvedNode.label = {
                    id: `${node.id}-label`,
                    text: node.tags.label,
                    x: pos.x,
                    y: pos.y + 35,
                    class: 'label',
                    style: {
                        'animation': style['animation'],
                        'animation-delay': style['animation-delay']
                    }
                };
            }

            state.nodes.push(resolvedNode);
            resolvedNodes[node.id] = resolvedNode;
        });
        currentPulse += 0.3 * this.config.metabolism;

        // 5. Resolve Links
        links.forEach((link, i) => {
            const srcNode = resolvedNodes[link.src];
            const dstNode = resolvedNodes[link.dst];
            
            if (srcNode && dstNode) {
                const linkStyle = {
                    'animation': `link-draw ${0.6 * this.config.metabolism}s ease-in both`,
                    'animation-delay': `${(currentPulse + (i * stagger))}s`,
                    '--link-color': ''
                };

                if (link.tags && link.tags.color) {
                    linkStyle['--link-color'] = link.tags.color;
                }

                state.links.push({
                    id: link.id,
                    x1: srcNode.x, y1: srcNode.y, x2: dstNode.x, y2: dstNode.y,
                    class: link.class || 'link',
                    style: linkStyle
                });
            }
        });

        // 6. Resolve Groups (Elastic Node-Anchored Envelopes)
        groups.forEach((group, i) => {
            try {
                if (!group.members) return;
                const memberNodes = group.members
                    .map(id => resolvedNodes[id])
                    .filter(n => n !== undefined && n.x !== undefined && n.y !== undefined);
                
                if (memberNodes.length > 0) {
                    const padding = (group.config && group.config.padding) ? group.config.padding : 25;
                    const minX = Math.min(...memberNodes.map(n => n.x)) - padding;
                    const minY = Math.min(...memberNodes.map(n => n.y)) - padding;
                    const maxX = Math.max(...memberNodes.map(n => n.x)) + padding;
                    const maxY = Math.max(...memberNodes.map(n => n.y)) + padding;
                    const width = maxX - minX;
                    const height = maxY - minY;
                    const centerX = minX + (width / 2);
                    const centerY = minY + (height / 2);

                    state.groups.push({
                        id: group.id,
                        type: 'group',
                        x: minX,
                        y: minY,
                        width: width,
                        height: height,
                        class: group.class || 'group',
                        style: {
                            'animation': `fade-pop ${0.5 * this.config.metabolism}s ease-out both`,
                            'animation-delay': `${(currentPulse + (i * stagger))}s`,
                            'transform-origin': `${centerX}px ${centerY}px`
                        }
                    });
                }
            } catch (e) {
                console.warn(`[ RESOLVER ] Failed to resolve group ${group.id}:`, e.message);
            }
        });

        return state;
    }

    resolveLayoutRecursive(layout, offset, allLayouts, overrides, anchors, depth = 0, registry = {}) {
        const { id, type, pos, config, members } = layout;
        const gap = config.gap || this.config.gridScale;
        const cols = config.columns || 3;
        const rows = config.rows || cols;

        if (!registry[id]) registry[id] = {};

        const totalWidth = (type === 'grid' || type === 'stack-h') ? (cols - 1) * gap : 0;
        const totalHeight = (type === 'grid' || type === 'stack-v') ? (rows - 1) * gap : 0;

        const anchor = config.anchor ?? 'center';
        let anchorOffset = { x: 0, y: 0 };

        if (anchor === 'center') {
            anchorOffset.x = totalWidth / 2;
            anchorOffset.y = totalHeight / 2;
        } else if (typeof anchor === 'number') {
            const r = Math.floor(anchor / cols);
            const c = anchor % cols;
            anchorOffset.x = c * gap;
            anchorOffset.y = r * gap;
        }

        const absBase = {
            x: offset.x + pos.x - anchorOffset.x,
            y: offset.y + pos.y - anchorOffset.y
        };

        const getCellPos = (index) => {
            if (type === 'grid') {
                const r = Math.floor(index / cols);
                const c = index % cols;
                return { x: absBase.x + (c * gap), y: absBase.y + (r * gap) };
            } else if (type === 'stack-h') {
                return { x: absBase.x + (index * gap), y: absBase.y };
            } else if (type === 'stack-v') {
                return { x: absBase.x, y: absBase.y + (index * gap) };
            }
            return absBase;
        };

        let minCells = 1;
        if (type === 'grid') minCells = cols * rows;
        if (type === 'stack-h') minCells = cols;
        if (type === 'stack-v') minCells = rows;

        const cellCount = Math.max(members.length, minCells);
        
        for (let i = 0; i < cellCount; i++) {
            const cellPos = getCellPos(i);
            const memberId = members[i];

            registry[id][i] = cellPos;

            if (memberId) {
                const childLayout = allLayouts.find(l => l.id === memberId);
                if (childLayout) {
                    this.resolveLayoutRecursive(childLayout, cellPos, allLayouts, overrides, anchors, depth + 1, registry);
                } else {
                    overrides[memberId] = cellPos;
                }
            }

            anchors.push({
                id: `${id}-a${i}`,
                x: cellPos.x,
                y: cellPos.y,
                status: memberId ? 'occupied' : 'empty',
                depth: depth
            });
        }
    }

    resolveBox(pos1, pos2) {
        let height = Math.abs(pos2.y - pos1.y);
        let width = Math.abs(pos2.x - pos1.x);
        let xshift = (pos1.x > pos2.x) ? width : 0;
        let yshift = (pos1.y > pos2.y) ? height : 0;
        return {
            x: pos1.x - xshift,
            y: pos1.y - yshift,
            width, height
        };
    }
}

export default Resolver;
