/**
 * L2Compiler.js
 * The Recursive Expansion Engine for PRISM v2.
 * Responsibility: Transform L1 Semantic Intent into L2 Symbolic IR.
 * Enforces the Integer Purity Law and the Fractal Law.
 * v6.3: Multi-collection name-resolution and semantic cross-linking.
 */

import BlueprintsRegistry from '../registry/BlueprintsRegistry.js';
import StyleBindings from '../registry/StyleBindings.json' with { type: 'json' };
import L3Integrity from '../shared/kernel/L3Integrity.js';
import L3Substrate from '../shared/kernel/L3Substrate.js';
import L2Selector from '../shared/kernel/L2Selector.js';

class L2Compiler {
    constructor(config = {}) {
        this.registry = config.registry || BlueprintsRegistry;
        this.blueprints = new Map(this.registry.blueprints.map(b => [b.id, b]));
        this.bindings = StyleBindings.bindings || [];
        this.substrate = new L3Substrate();
    }

    /**
     * PASS 1: EXPAND (L1 -> L2)
     */
    compile(model) {
        console.log('[ L2COMPILER ] Compiling Symbolic IR & Graph (Sovereign Edition)...');
        
        // 0. Reset Adjacency Graph
        this.substrate.clear();

        const ir = {
            metadata: { hash: null, hashes: {} },
            styles: [], 
            nodes: {},
            layouts: {}, 
            templates: {},
            cells: {},
            graph: {},
            routes: []
        };

        // 1. Extract L1 Intent
        const l1 = (model instanceof Object && typeof model.exportModel === 'function') ? model.exportModel() : model;
        const nodes = l1.node || [];
        const links = l1.link || [];
        const layouts = l1.layout || [];
        const styles = l1.style || [];
        const groups = l1.group || [];
        const zones = l1.zone || [];
        const routes = l1.route || [];

        ir.styles = styles;

        // 1.2 Resolve Semantic Routes into Symbolic IR
        const resolvedRoutes = [];
        routes.forEach(route => {
            const srcId = L2Selector.resolveTerminal(route.src, nodes);
            const dstId = L2Selector.resolveTerminal(route.dst, nodes);
            
            const spec = route.spec || {};
            const isStrict = spec.strict !== false; // Default: true
            const nodePoolIds = new Set(nodes.map(n => n.id));

            if (!srcId || !dstId) {
                console.warn(`[ L2COMPILER ] Route ${route.id} (${route.name}) rejected: Missing terminal ${!srcId ? route.src : route.dst}`);
                return;
            }

            let resolvedHops = [];
            let hasMissingHop = false;
            
            // Phase A: Sequential Expansion (Selectors or IDs)
            (route.hops || []).forEach(hop => {
                if (typeof hop === 'object' && hop !== null) {
                    const matches = L2Selector.select(hop, nodes);
                    matches.forEach(m => resolvedHops.push(m.id));
                } else {
                    // Semantic Resolution (ID or Name)
                    const resolvedHopId = L2Selector.resolveTerminal(hop, nodes);
                    if (nodePoolIds.has(resolvedHopId)) {
                        resolvedHops.push(resolvedHopId);
                    } else {
                        hasMissingHop = true;
                    }
                }
            });

            // Phase B: Symbolic Policy Enforcement
            if (isStrict && hasMissingHop) {
                console.warn(`[ L2COMPILER ] Route ${route.id} rejected: Missing intermediate hop in strict mode.`);
                return;
            }

            // Phase C: Surgical Terminal Deduplication (Sequence-Aware)
            if (resolvedHops.length > 0 && resolvedHops[0] === srcId) {
                resolvedHops.shift();
            }
            if (resolvedHops.length > 0 && resolvedHops[resolvedHops.length - 1] === dstId) {
                resolvedHops.pop();
            }

            resolvedRoutes.push({ 
                ...route, 
                src: srcId, 
                dst: dstId, 
                hops: resolvedHops 
            });
        });
        ir.routes = resolvedRoutes;

        // 1.5 Process Layouts & Substrate Hierarchy (H-Plane)
        layouts.forEach(layout => {
            const spec = layout.spec || {};
            const cols = spec.columns || 3;
            let resolvedMembers = [];
            if (layout.members) {
                for (let i = 0; i < layout.members.length; i++) {
                    const member = layout.members[i];
                    if (member === null) {
                        resolvedMembers.push(null);
                        continue;
                    }
                    if (typeof member === 'object') {
                        // Semantic Selector (Targeting Nodes or Layouts)
                        const matches = L2Selector.select(member, [...nodes, ...layouts]);
                        matches.forEach(m => resolvedMembers.push(m.id));
                    } else {
                        // Semantic Resolution (ID or Name)
                        const resolvedId = L2Selector.resolveTerminal(member, [...nodes, ...layouts]);
                        resolvedMembers.push(resolvedId || null);
                    }
                }
            }
            
            const rows = spec.rows || Math.ceil(resolvedMembers.length / cols) || 1;

            // Resolve Zone back-links using Semantic IDs
            const associatedZones = zones.filter(z => {
                const resolvedZoneLayoutId = L2Selector.resolveTerminal(z.layout, layouts);
                return resolvedZoneLayoutId === layout.id;
            });

            ir.layouts[layout.id] = {
                id: layout.id,
                columns: cols,
                rows: rows,
                bRadius: 21, // Default visual boundary for layouts
                resolvedMembers: resolvedMembers,
                boundingBox: this.compileLayoutCells(layout, resolvedMembers, ir.cells, associatedZones)
            };
        });

        // Sovereign Contract: Identify Root Layouts (Second Pass)
        Object.keys(ir.layouts).forEach(id => {
            ir.layouts[id].isRoot = !this.substrate.memberToParent.has(id);
        });

        // 2. Map Relational Topology (T-Plane)
        links.forEach(link => {
            const srcId = L2Selector.resolveTerminal(link.src, nodes);
            const dstId = L2Selector.resolveTerminal(link.dst, nodes);
            if (srcId && dstId) {
                this.substrate.registerRelation(srcId, link.id);
                this.substrate.registerRelation(dstId, link.id);
            }
        });

        // Register Resolved Route Relations in Substrate
        ir.routes.forEach(route => {
            if (route.src) this.substrate.registerRelation(route.src, route.id);
            if (route.dst) this.substrate.registerRelation(route.dst, route.id);
            (route.hops || []).forEach(hopId => {
                this.substrate.registerRelation(hopId, route.id);
            });
        });

        // 3. Map Semantic Grouping (S-Plane)
        zones.forEach(zone => {
            const resolvedLayoutId = L2Selector.resolveTerminal(zone.layout, layouts);
            if (resolvedLayoutId) this.substrate.registerZone(resolvedLayoutId, zone.id);
            if (resolvedLayoutId && zone.cells) {
                zone.cells.forEach(idx => {
                    const cellId = `${resolvedLayoutId}-c${idx}`;
                    this.substrate.registerGroupMembership(zone.id, cellId);
                });
            }
        });

        groups.forEach(group => {
            if (group.members) {
                const resolvedMembers = [];
                group.members.forEach(member => {
                    if (typeof member === 'object') {
                        const matches = L2Selector.select(member, nodes);
                        matches.forEach(m => resolvedMembers.push(m.id));
                    } else {
                        const resolvedId = L2Selector.resolveTerminal(member, nodes);
                        if (resolvedId) resolvedMembers.push(resolvedId);
                    }
                });
                group.members = resolvedMembers;
                resolvedMembers.forEach(mId => this.substrate.registerGroupMembership(group.id, mId));
            }
        });

        // 4. Expand Blueprints
        nodes.forEach(node => {
            const type = node.spec?.type || node.type;
            const blueprint = this.blueprints.get(type);
            if (blueprint) {
                ir.nodes[node.id] = this.expandNode(node, blueprint);
                if (!ir.templates[type]) {
                    ir.templates[type] = this.compileTemplate(blueprint);
                }
            }
        });

        // 5. Capture Graph for the L2 State (with Deterministic Sorting)
        const sortIds = (set) => Array.from(set).sort();
        ir.graph = {
            h: Object.fromEntries(Array.from(this.substrate.parentToMembers.entries()).map(([k, v]) => [k, sortIds(v)])),
            t: Object.fromEntries(Array.from(this.substrate.nodeToPaths.entries()).map(([k, v]) => [k, sortIds(v)])),
            s: Object.fromEntries(Array.from(this.substrate.groupToMembers.entries()).map(([k, v]) => [k, sortIds(v)]))
        };

        // 6. Decomposed Hashing (Merkle Islands)
        const islandHashes = {
            graph: L3Integrity.hash(ir.graph),
            templates: L3Integrity.hash(ir.templates),
            cells: L3Integrity.hash(ir.cells),
            styles: L3Integrity.hash(ir.styles),
            nodes: L3Integrity.hash(ir.nodes),
            routes: L3Integrity.hash(ir.routes),
            layouts: L3Integrity.hash(ir.layouts)
        };
        ir.metadata.hashes = islandHashes;
        
        ir.metadata.hash = L3Integrity.hash({
            styles: ir.styles.sort((a, b) => a.id > b.id ? 1 : -1),
            templates: ir.templates,
            graph: ir.graph,
            cells: ir.cells,
            layouts: ir.layouts,
            routes: ir.routes
        }, ['metadata', 'boundingBox']);
        
        return ir;
    }

    /**
     * Decomposes a Layout into relative Cell atomics.
     */
    compileLayoutCells(layout, resolvedMembers, cellRegistry, associatedZones = []) {
        const { id } = layout;
        const spec = layout.spec || {};
        const type = spec.type || 'grid';
        const gap = spec.gap || 60;
        const cols = spec.columns || 3;
        const rows = spec.rows || Math.ceil(resolvedMembers.length / cols) || 1;
        const padding = spec.padding || 0;
        const nodeRadius = 21;

        const totalWidth = (type === 'grid' || type === 'stack-h') ? (cols - 1) * gap : 0;
        const totalHeight = (type === 'grid' || type === 'stack-v') ? (rows - 1) * gap : 0;
        
        const align = spec.align ?? 'center';
        let offset = { x: 0, y: 0 };
        if (align === 'center') {
            offset.x = -Math.round(totalWidth / 2);
            offset.y = -Math.round(totalHeight / 2);
        }

        const cellCount = Math.max(resolvedMembers.length, (type === 'grid' ? cols * rows : (type === 'stack-h' ? cols : rows)));
        
        let cellMinX = Infinity, cellMinY = Infinity, cellMaxX = -Infinity, cellMaxY = -Infinity;
        const localCellCoords = {};

        for (let i = 0; i < cellCount; i++) {
            const cellId = `${id}-c${i}`;
            const r = Math.floor(i / cols);
            const c = i % cols;
            
            let relX = offset.x;
            let relY = offset.y;

            if (type === 'grid') { relX += c * gap; relY += r * gap; }
            else if (type === 'stack-h') { relX += i * gap; }
            else if (type === 'stack-v') { relY += i * gap; }

            cellRegistry[cellId] = { id: cellId, x: relX, y: relY };
            localCellCoords[i] = { x: relX, y: relY };
            
            cellMinX = Math.min(cellMinX, relX);
            cellMinY = Math.min(cellMinY, relY);
            cellMaxX = Math.max(cellMaxX, relX);
            cellMaxY = Math.max(cellMaxY, relY);

            // Register Layout -> Cell
            this.substrate.registerContainment(id, cellId);

            // Register Cell -> Node (Occupancy)
            const memberId = resolvedMembers[i];
            if (memberId) {
                this.substrate.registerContainment(cellId, memberId);
            }
        }

        let finalMinX = cellMinX - nodeRadius - padding;
        let finalMinY = cellMinY - nodeRadius - padding;
        let finalMaxX = cellMaxX + nodeRadius + padding;
        let finalMaxY = cellMaxY + nodeRadius + padding;

        associatedZones.forEach(zone => {
            const targetCells = zone.cells || [];
            const points = targetCells.map(idx => localCellCoords[idx]).filter(p => p !== undefined);
            if (points.length > 0) {
                const zoneSpec = zone.spec || {};
                const zonePadding = zoneSpec.padding !== undefined ? (zoneSpec.padding + nodeRadius) : Math.round(gap / 2);
                
                finalMinX = Math.min(finalMinX, Math.min(...points.map(p => p.x)) - zonePadding);
                finalMinY = Math.min(finalMinY, Math.min(...points.map(p => p.y)) - zonePadding);
                finalMaxX = Math.max(finalMaxX, Math.max(...points.map(p => p.x)) + zonePadding);
                finalMaxY = Math.max(finalMaxY, Math.max(...points.map(p => p.y)) + zonePadding);
            }
        });

        return {
            minX: finalMinX,
            minY: finalMinY,
            maxX: finalMaxX,
            maxY: finalMaxY
        };
    }

    /**
     * Compiles a blueprint into a reusable symbolic template.
     */
    compileTemplate(blueprint) {
        const atomics = [];
        this.processComponents(blueprint.components, atomics);
        
        return {
            id: blueprint.id,
            scale: blueprint.scale || 1.0,
            atomics: atomics
        };
    }

    /**
     * Recursively processes components, flattening groups into a single atomic list.
     */
    processComponents(components, targetList, parentId = '') {
        if (!components) return;
        components.forEach(comp => {
            const id = parentId ? `${parentId}/${comp.id}` : comp.id;
            const kind = comp.kind || comp.type; // Resilience for terminology drift

            if (kind === 'group' && comp.components) {
                this.processComponents(comp.components, targetList, id);
            } else if (kind) {
                const config = Object.assign({}, comp.config);
                if (comp.transform) config.transform = comp.transform; 
                
                targetList.push({
                    id: id,
                    kind: kind.includes(':') ? kind.split(':')[1] : kind,
                    config: config,
                    commands: comp.commands || null
                });
            }
        });
    }

    /**
     * Resolves node instance metadata (handles, boundary).
     */
    expandNode(node, blueprint) {
        const expanded = {
            id: node.id,
            name: node.name || null,
            type: node.spec?.type || node.type,
            templateId: blueprint.id,
            boundary: blueprint.boundary,
            bRadius: blueprint.boundary?.r || 21, // Physical Shell Size
            styleInterface: blueprint.styleInterface || [],
            styles: this.resolveStyles(node), // Resolved Style IDs
            handles: {},
            tags: node.tags || {},
            spec: node.spec || {}
        };

        // 1. Resolve and Project Handles
        if (blueprint.ports) {
            Object.keys(blueprint.ports).forEach(handleId => {
                const handlePos = blueprint.ports[handleId];
                
                // If it's the center, no projection needed
                if (handleId === 'center' || (handlePos.x === 0 && handlePos.y === 0)) {
                    expanded.handles[handleId] = { x: 0, y: 0 };
                    return;
                }

                // Project Handle to Boundary
                const projected = this.projectToBoundary(handlePos, blueprint.boundary);
                expanded.handles[handleId] = {
                    x: Math.round(projected.x),
                    y: Math.round(projected.y)
                };
            });
        }

        return expanded;
    }

    /**
     * Resolves the list of Style IDs applicable to an entity.
     */
    resolveStyles(node) {
        const matchedStyles = new Set();
        this.bindings.forEach(b => {
            let isMatch = true;
            if (b.match.kind && b.match.kind !== node.kind) isMatch = false;
            const type = node.spec?.type || node.type;
            if (b.match.type && b.match.type !== type) isMatch = false;
            if (b.match.tags) {
                Object.keys(b.match.tags).forEach(t => {
                    if (!node.tags || node.tags[t] !== b.match.tags[t]) isMatch = false;
                });
            }
            if (isMatch) b.styles.forEach(s => matchedStyles.add(s));
        });
        return Array.from(matchedStyles);
    }

    /**
     * Projects a relative coordinate to the perimeter of a boundary shape.
     */
    projectToBoundary(pos, boundary) {
        if (!boundary) return pos;

        if (boundary.type === 'circle') {
            const r = boundary.r;
            const dist = Math.sqrt(pos.x * pos.x + pos.y * pos.y);
            if (dist === 0) return pos;
            return {
                x: (pos.x / dist) * r,
                y: (pos.y / dist) * r
            };
        }

        if (boundary.type === 'rect') {
            const w = boundary.w / 2;
            const h = boundary.h / 2;
            const absX = Math.abs(pos.x);
            const absY = Math.abs(pos.y);

            if (absX === 0 && absY === 0) return pos;

            // Simple ray-box intersection from origin
            const scaleX = w / absX;
            const scaleY = h / absY;
            const scale = Math.min(scaleX, scaleY);

            return {
                x: pos.x * scale,
                y: pos.y * scale
            };
        }

        return pos;
    }
}

export default L2Compiler;
