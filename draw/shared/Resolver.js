/*
Resolver.js
Shared Geometric Resolver for PRISM.
Responsibility: Transform L1 Semantic Model into L2/L3 Spatial IR.
Stateless and decoupled from physical realization (SVG/DOM).
*/

import Blueprints from './Blueprints.js';
import Animations from './Animations.js';
import PathResolver from './PathResolver.js';

class Resolver {
    constructor(config = {}) {
        this.config = Object.assign({
            viewport: { w: 1920, h: 1080 },
            gridScale: 60,
            metabolism: 1.0 // Global speed multiplier
        }, config);
    }

    snap(val) {
        return Math.round(val);
    }

    snapPos(pos) {
        return { x: this.snap(pos.x), y: this.snap(pos.y) };
    }

    /**
     * Converts a Command Array into an SVG Path string.
     */
    compileCommands(commands) {
        if (!commands) return null;
        return commands.map(cmd => {
            const [type, ...args] = cmd;
            return `${type}${args.join(' ')}`;
        }).join(' ');
    }

    /**
     * PASS 2: RESOLVE (L2 -> L3)
     * Transforms Symbolic IR into Absolute Spatial IR.
     * @param {Object} model - The L1 Semantic Model (for layouts).
     * @param {Object} l2ir - The L2 Symbolic IR (from L2Compiler).
     * @returns {Object} resolvedState - Geometric IR.
     */
    resolve(model, l2ir) {
        console.log('[ RESOLVER ] Resolving Spatial IR...');
        const state = {
            templates: {},
            nodes: [],
            links: [],
            routes: [],
            zones: [],
            groups: [],
            anchors: []
        };

        // 1. Compile Template Commands
        if (l2ir.templates) {
            Object.keys(l2ir.templates).forEach(tId => {
                const template = l2ir.templates[tId];
                state.templates[tId] = {
                    id: template.id,
                    scale: template.scale || 1.0,
                    atomics: template.atomics.map(atomic => {
                        const resolvedAtomic = Object.assign({}, atomic);
                        if (atomic.commands) {
                            resolvedAtomic.d = this.compileCommands(atomic.commands);
                            delete resolvedAtomic.commands;
                        }
                        return resolvedAtomic;
                    })
                };
            });
        }

        const getEntities = (kind) => (typeof model.get === 'function') ? model.get(kind) : (model[kind] || []);

        const layouts = getEntities('layout');
        const links = getEntities('link');
        const routes = getEntities('route');
        const zones = getEntities('zone');
        const groups = getEntities('group');

        const layoutOverrides = {};
        const cellRegistry = {}; 
        const resolvedNodes = {}; 

        // Time of Birth Tracking
        let currentPulse = 0;
        const stagger = 0.05 * this.config.metabolism; // 50ms base stagger

        // 2. Identify Root Layouts
        const allMembers = new Set();
        layouts.forEach(l => {
            if (l.members) {
                l.members.forEach(m => {
                    if (m) allMembers.add(m);
                });
            }
        });
        
        const roots = layouts.filter(l => !allMembers.has(l.id));

        // 3. Recursively resolve layouts
        roots.forEach(root => {
            this.resolveLayoutRecursive(root, { x: 0, y: 0 }, layouts, layoutOverrides, state.anchors, 0, cellRegistry);
        });

        // 4. Resolve Zones
        zones.forEach((zone, i) => {
            let box = null;
            try {
                if (zone.layout && cellRegistry[zone.layout]) {
                    const layout = layouts.find(l => l.id === zone.layout);
                    const gap = layout && layout.config && layout.config.gap ? layout.config.gap : this.config.gridScale;
                    const dynamicPadding = this.snap(gap / 2);
                    const targetCells = zone.cells || [];
                    const points = targetCells.map(idx => cellRegistry[zone.layout][idx]).filter(p => p !== undefined);
                    
                    if (points.length > 0) {
                        const minX = this.snap(Math.min(...points.map(p => p.x)) - dynamicPadding);
                        const minY = this.snap(Math.min(...points.map(p => p.y)) - dynamicPadding);
                        const maxX = this.snap(Math.max(...points.map(p => p.x)) + dynamicPadding);
                        const maxY = this.snap(Math.max(...points.map(p => p.y)) + dynamicPadding);
                        box = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
                    }
                } 
                if (!box && zone.pos1 && zone.pos2 && zone.pos1.y !== undefined && zone.pos2.y !== undefined) {
                    box = this.resolveBox(zone.pos1, zone.pos2);
                }

                if (box) {
                    const centerX = this.snap(box.x + (box.width / 2));
                    const centerY = this.snap(box.y + (box.height / 2));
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

        // 5. Resolve Nodes (L2 -> L3 Absolute Snap)
        const nodes = getEntities('node');
        Object.keys(l2ir.nodes).forEach((nodeId, i) => {
            const l2node = l2ir.nodes[nodeId];
            const node = nodes.find(n => n.id === nodeId);
            const rawPos = layoutOverrides[nodeId] || (node ? node.pos : { x: 0, y: 0 }); 
            const absPos = this.snapPos(rawPos);

            // Style Resolution
            const style = {
                '--icon-color': '',
                '--status-color': ''
            };
            
            const tags = l2node.tags || {};
            if (tags.color) style['--icon-color'] = tags.color;
            if (tags.state === 'error') style['--status-color'] = '#f44336';
            if (tags.state === 'ok') style['--status-color'] = '#4caf50';
            
            style['animation'] = `fade-in ${0.4 * this.config.metabolism}s ease-out both`;
            style['animation-delay'] = `${(currentPulse + (i * stagger))}s`;

            const resolvedNode = {
                id: l2node.id,
                type: l2node.type,
                templateId: l2node.templateId,
                x: absPos.x,
                y: absPos.y,
                class: 'icon',
                style,
                handles: {}
            };

            // Resolve Absolute Handles
            Object.keys(l2node.handles).forEach(hId => {
                const relHandle = l2node.handles[hId];
                resolvedNode.handles[hId] = {
                    x: absPos.x + relHandle.x,
                    y: absPos.y + relHandle.y
                };
            });

            // Resolve Label
            if (tags.label) {
                resolvedNode.label = {
                    id: `${l2node.id}-label`,
                    text: tags.label,
                    x: absPos.x,
                    y: this.snap(absPos.y + 35),
                    class: 'label',
                    style: {
                        'animation': style['animation'],
                        'animation-delay': style['animation-delay']
                    }
                };
            }

            state.nodes.push(resolvedNode);
            resolvedNodes[l2node.id] = resolvedNode;
        });
        currentPulse += 0.3 * this.config.metabolism;

        // 6. Resolve Links
        links.forEach((link, i) => {
            const srcNode = resolvedNodes[link.src];
            const dstNode = resolvedNodes[link.dst];
            
            if (srcNode && dstNode) {
                const linkStyle = {
                    'animation': `link-unfurl ${0.6 * this.config.metabolism}s ease-in both`,
                    'animation-delay': `${(currentPulse + (i * stagger))}s`,
                    '--link-color': ''
                };

                if (link.tags && link.tags.color) {
                    linkStyle['--link-color'] = link.tags.color;
                }

                // Default to center handle if exists, otherwise node center
                const srcPos = srcNode.handles?.center || { x: srcNode.x, y: srcNode.y };
                const dstPos = dstNode.handles?.center || { x: dstNode.x, y: dstNode.y };

                state.links.push({
                    id: link.id,
                    pathLength: 100,
                    'stroke-dasharray': 100,
                    'stroke-dashoffset': 100,
                    x1: this.snap(srcPos.x), y1: this.snap(srcPos.y), 
                    x2: this.snap(dstPos.x), y2: this.snap(dstPos.y),
                    class: link.class || 'link',
                    style: linkStyle
                });
            }
        });

        // 7. Resolve Routes
        routes.forEach((route, i) => {
            const sequence = [route.src, ...(route.hops || []), route.dst];
            const points = sequence
                .map(id => resolvedNodes[id])
                .filter(n => n !== undefined)
                .map(n => ({ x: n.x, y: n.y }));

            if (points.length >= 2) {
                const result = PathResolver.resolve(points, route.config);
                const routeStyle = {
                    'animation': `link-unfurl ${0.6 * this.config.metabolism}s ease-in both`,
                    'animation-delay': `${(currentPulse + (i * stagger))}s`,
                    '--link-color': ''
                };

                if (route.tags && route.tags.color) {
                    routeStyle['--link-color'] = route.tags.color;
                }

                state.routes.push({
                    id: route.id,
                    pathLength: 100,
                    'stroke-dasharray': 100, 
                    'stroke-dashoffset': 100,
                    d: result.d,
                    class: route.class || 'link',
                    style: routeStyle
                });

                // Handle Debug Visualization
                if (route.config.debug && result.corners) {
                    const nodesInSequence = [route.src, ...(route.hops || []), route.dst];
                    result.corners.forEach((cData, cIdx) => {
                        const targetIdx = route.config.close ? cIdx : cIdx + 1;
                        const targetNodeId = nodesInSequence[targetIdx];
                        const targetNode = resolvedNodes[targetNodeId];
                        if (targetNode) {
                            if (!targetNode.debug) targetNode.debug = [];
                            targetNode.debug.push({
                                type: 'handle-pair',
                                p1: cData.h1,
                                p2: cData.h2
                            });
                        }
                    });
                }
            }
        });

        // 8. Resolve Groups (Elastic Node-Anchored Envelopes)
        groups.forEach((group, i) => {
            try {
                if (!group.members) return;
                const memberNodes = group.members
                    .map(id => resolvedNodes[id])
                    .filter(n => n !== undefined && n.x !== undefined && n.y !== undefined);
                
                if (memberNodes.length > 0) {
                    const padding = this.snap((group.config && group.config.padding) ? group.config.padding : 25);
                    const minX = this.snap(Math.min(...memberNodes.map(n => n.x)) - padding);
                    const minY = this.snap(Math.min(...memberNodes.map(n => n.y)) - padding);
                    const maxX = this.snap(Math.max(...memberNodes.map(n => n.x)) + padding);
                    const maxY = this.snap(Math.max(...memberNodes.map(n => n.y)) + padding);
                    const width = maxX - minX;
                    const height = maxY - minY;
                    const centerX = this.snap(minX + (width / 2));
                    const centerY = this.snap(minY + (height / 2));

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
            anchorOffset.x = this.snap(totalWidth / 2);
            anchorOffset.y = this.snap(totalHeight / 2);
        } else if (typeof anchor === 'number') {
            const r = Math.floor(anchor / cols);
            const c = anchor % cols;
            anchorOffset.x = c * gap;
            anchorOffset.y = r * gap;
        }

        const absBase = {
            x: this.snap(offset.x + pos.x - anchorOffset.x),
            y: this.snap(offset.y + pos.y - anchorOffset.y)
        };

        const getCellPos = (index) => {
            if (type === 'grid') {
                const r = Math.floor(index / cols);
                const c = index % cols;
                return { x: this.snap(absBase.x + (c * gap)), y: this.snap(absBase.y + (r * gap)) };
            } else if (type === 'stack-h') {
                return { x: this.snap(absBase.x + (index * gap)), y: this.snap(absBase.y) };
            } else if (type === 'stack-v') {
                return { x: this.snap(absBase.x), y: this.snap(absBase.y + (index * gap)) };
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
        let height = this.snap(Math.abs(pos2.y - pos1.y));
        let width = this.snap(Math.abs(pos2.x - pos1.x));
        let xshift = (pos1.x > pos2.x) ? width : 0;
        let yshift = (pos1.y > pos2.y) ? height : 0;
        return {
            x: this.snap(pos1.x - xshift),
            y: this.snap(pos1.y - yshift),
            width, height
        };
    }
}

export default Resolver;
