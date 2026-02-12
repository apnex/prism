/*
L3Resolver.js
Layer 3.2: Spatial Settlement.
Responsibility: Resolves absolute coordinates, topology, and Z-order into the geometry namespace.
v1.2.0: Semantic Persistence (Name retention) & Sovereign Z-Order.
*/

import L3Dock from './L3Dock.js';
import L3Policy from './L3Policy.js';
import L3PathFinder from './L3PathFinder.js';

class L3Resolver {
    constructor(config = {}) {
        this.config = Object.assign({
            viewport: { w: 1920, h: 1080 },
            gridScale: 60
        }, config);

        // Sovereign Z-Hierarchy
        this.Z_LAYER = {
            LAYOUT: 0,
            ZONE: 10,
            GROUP: 20,
            LINK: 30,
            ROUTE: 40,
            CELL: 50,
            NODE: 100
        };
    }

    /**
     * Resolves the L1/L2 input into a physical coordinate space.
     */
    resolve(l1state, l2ir, substrate) {
        console.log('[ L3RESOLVER ] Settling Spatial Geometry...');
        
        const geometry = {
            nodes: [],
            links: [],
            routes: [],
            zones: [],
            groups: [],
            cells: [],
            layouts: []
        };

        const allLayouts = l1state.layout || [];
        const cellOverrides = l2ir.cells || {}; 
        const settledLayouts = new Set(); // The Settlement Shield

        // 1. Resolve Viewport Anchors (Root Layouts)
        const rootLayouts = allLayouts.filter(l => {
            const l2Layout = l2ir.layouts[l.id];
            if (l2Layout && l2Layout.isRoot !== undefined) return l2Layout.isRoot;
            return !substrate.memberToParent.has(l.id);
        });
        
        rootLayouts.forEach(layout => {
            const l2Layout = l2ir.layouts[layout.id];
            const origin = L3Dock.resolve(layout.pos || {}, this.config.viewport, l2Layout?.boundingBox);
            this.resolveLayoutRecursive(layout, origin, allLayouts, cellOverrides, geometry.cells, geometry.layouts, 0, l2ir, settledLayouts);
        });

        // 2. Settle Nodes into Cells
        Object.keys(l2ir.nodes).forEach(nodeId => {
            const node = l2ir.nodes[nodeId];
            const cellId = substrate.memberToParent.get(nodeId);
            const cell = geometry.cells.find(c => c.id === cellId);

            if (cell) {
                const styleRefs = ["node", ...(node.styles || [])];
                if (node.templateId) styleRefs.push(node.templateId);

                geometry.nodes.push({
                    id: nodeId,
                    name: node.name, // Semantic Persistence
                    x: cell.x,
                    y: cell.y,
                    z: this.Z_LAYER.NODE,
                    templateId: node.templateId,
                    styleRefs: styleRefs,
                    label: node.tags?.label ? { text: node.tags.label } : null
                });
            }
        });

        const terminals = Object.fromEntries([
            ...geometry.nodes.map(n => [n.id, n]),
            ...geometry.layouts.map(l => [l.id, l])
        ]);

        // 3. Resolve Links
        const links = l1state.link || [];
        links.forEach(link => {
            const srcId = this.resolveId(link.src, [...(l1state.node || []), ...allLayouts]);
            const dstId = this.resolveId(link.dst, [...(l1state.node || []), ...allLayouts]);
            
            const src = terminals[srcId];
            const dst = terminals[dstId];
            
            if (src && dst) {
                geometry.links.push({
                    id: link.id,
                    name: link.name, // Semantic Persistence
                    x1: src.x, y1: src.y,
                    x2: dst.x, y2: dst.y,
                    z: this.Z_LAYER.LINK,
                    styleRefs: ["link", ...(link.styles || [])]
                });
            }
        });

        // 4. Resolve Zones
        const zones = l1state.zone || [];
        zones.forEach(zone => {
            const resolvedLayoutId = this.resolveId(zone.layout, allLayouts);
            if (!resolvedLayoutId) return;

            const targetCells = zone.cells || [];
            const points = targetCells.map(idx => {
                const cId = `${resolvedLayoutId}-c${idx}`;
                return geometry.cells.find(c => c.id === cId);
            }).filter(p => p !== undefined);

            if (points.length > 0) {
                const padding = zone.spec?.padding || 0;
                const minThickness = 21; 
                
                // Fidelity Pass: Calculate bounding box based on member dimensions
                let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                
                targetCells.forEach(idx => {
                    const cId = `${resolvedLayoutId}-c${idx}`;
                    const cell = geometry.cells.find(c => c.id === cId);
                    if (!cell) return;

                    const memberId = substrate.parentToMembers.get(cell.id)?.values().next().value;
                    const l2Layout = l2ir.layouts[memberId];
                    const l2Node = l2ir.nodes[memberId];

                    if (l2Layout && l2Layout.boundingBox) {
                        const bb = l2Layout.boundingBox;
                        minX = Math.min(minX, cell.x + bb.minX);
                        minY = Math.min(minY, cell.y + bb.minY);
                        maxX = Math.max(maxX, cell.x + bb.maxX);
                        maxY = Math.max(maxY, cell.y + bb.maxY);
                    } else if (l2Node) {
                        minX = Math.min(minX, cell.x - minThickness);
                        minY = Math.min(minY, cell.y - minThickness);
                        maxX = Math.max(maxX, cell.x + minThickness);
                        maxY = Math.max(maxY, cell.y + minThickness);
                    } else {
                        minX = Math.min(minX, cell.x - minThickness);
                        minY = Math.min(minY, cell.y - minThickness);
                        maxX = Math.max(maxX, cell.x + minThickness);
                        maxY = Math.max(maxY, cell.y + minThickness);
                    }
                });

                minX -= padding;
                minY -= padding;
                maxX += padding;
                maxY += padding;

                const box = this.resolveBox({ x: minX, y: minY }, { x: maxX, y: maxY });
                
                geometry.zones.push({
                    id: zone.id,
                    name: zone.name, // Semantic Persistence
                    ...box,
                    z: this.Z_LAYER.ZONE,
                    styleRefs: ["zone"]
                });
            }
        });

        // 5. Resolve Groups
        const groups = l1state.group || [];
        groups.forEach(group => {
            const points = (group.members || []).map(idOrName => {
                const resolvedId = this.resolveId(idOrName, l1state.node || []);
                return terminals[resolvedId];
            }).filter(n => n !== undefined);

            if (points.length > 0) {
                const padding = group.spec?.padding || 20;
                const minThickness = 21;

                let minX = Math.min(...points.map(p => p.x)) - padding - minThickness;
                let minY = Math.min(...points.map(p => p.y)) - padding - minThickness;
                let maxX = Math.max(...points.map(p => p.x)) + padding + minThickness;
                let maxY = Math.max(...points.map(p => p.y)) + padding + minThickness;

                const box = this.resolveBox({ x: minX, y: minY }, { x: maxX, y: maxY });
                
                geometry.groups.push({
                    id: group.id,
                    name: group.name, // Semantic Persistence
                    ...box,
                    z: this.Z_LAYER.GROUP,
                    styleRefs: ["group"]
                });
            }
        });

        // 6. Resolve Routes
        const routes = l2ir.routes || [];
        routes.forEach(route => {
            const routeSpec = route.spec || route.config || {};
            let sequence = [route.src, ...(route.hops || []), route.dst];
            
            if (routeSpec.close && route.src === route.dst && sequence.length > 2) {
                sequence.pop();
            }

            const points = sequence.map(id => terminals[id]).filter(n => n !== undefined).map(n => ({ x: n.x, y: n.y }));
            if (points.length < 2) return;

            // PRECEDENCE: Route Override > Local Node Override > Physical Body Radius
            const effectiveRadii = sequence.map(id => {
                const l2Node = l2ir.nodes[id];
                const l2Layout = l2ir.layouts[id];
                const entity = l2Node || l2Layout;
                
                const routeRadius = routeSpec.radius;
                const entityRadius = entity?.spec?.radius;
                const bodyRadius = entity?.bRadius || 21;

                return routeRadius ?? entityRadius ?? bodyRadius;
            });

            const res = L3PathFinder.resolve(points, effectiveRadii, routeSpec);
            
            const resolvedRoute = {
                id: route.id,
                name: route.name, // Semantic Persistence
                srcId: route.src,
                dstId: route.dst,
                d: res.d,
                z: this.Z_LAYER.ROUTE,
                styleRefs: ["route"]
            };

            if (routeSpec.debug) {
                resolvedRoute.debug = res.debugPoints.map((p, idx) => ({
                    id: `${route.id}-h${idx}`,
                    x: Math.round(p.x),
                    y: Math.round(p.y),
                    type: p.type
                }));
            }

            geometry.routes.push(resolvedRoute);
        });

        return geometry;
    }

    /**
     * Snap coordinate to integer.
     */
    snap(val) { return Math.round(val); }

    /**
     * Resolves an ID or Name against a collection.
     */
    resolveId(identifier, collection) {
        const entity = collection.find(e => e.id === identifier || e.name === identifier);
        return entity ? entity.id : null;
    }

    /**
     * Recursively settles layouts and their children.
     */
    resolveLayoutRecursive(layout, origin, allLayouts, cellOverrides, cellList, layoutList, depth, l2ir, settledLayouts) {
        if (settledLayouts.has(layout.id)) return;
        settledLayouts.add(layout.id);

        const { id, name, spec } = layout;
        const resolvedMembers = l2ir.layouts[id]?.resolvedMembers || [];
        
        // Register Layout Geometry
        layoutList.push({ id, name, x: origin.x, y: origin.y, z: this.Z_LAYER.LAYOUT, depth, styleRefs: ["layout"] });

        // Resolve Local Cells
        const l2Layout = l2ir.layouts[id] || {};
        const cols = l2Layout.columns || spec.columns || 3;
        const rows = l2Layout.rows || spec.rows || Math.ceil(resolvedMembers.length / cols) || 1;
        const gap = spec.gap || this.config.gridScale;
        
        const cellCount = Math.max(resolvedMembers.length, rows * cols);

        for (let i = 0; i < cellCount; i++) {
            const cellId = `${id}-c${i}`;
            const l2Cell = l2ir.cells[cellId] || { x: 0, y: 0 };
            
            // Fractal Law: Absolute Position = Origin + SymbolicRelativePosition
            const absCellPos = { 
                x: origin.x + l2Cell.x, 
                y: origin.y + l2Cell.y 
            };
            
            const memberId = resolvedMembers[i];
            if (memberId) {
                const childLayout = allLayouts.find(l => l.id === memberId);
                if (childLayout) {
                    const nestedOrigin = this.resolveAttachment(childLayout, absCellPos, l2ir);
                    
                    // Recursive Accumulation
                    this.resolveLayoutRecursive(childLayout, nestedOrigin, allLayouts, cellOverrides, cellList, layoutList, depth + 1, l2ir, settledLayouts);
                }
            }

            const styleRefs = ["cell", `anchor-l${depth}`];
            if (memberId) styleRefs.push("status-occupied");
            else styleRefs.push("status-empty");

            cellList.push({ 
                id: cellId, 
                x: absCellPos.x, 
                y: absCellPos.y, 
                z: this.Z_LAYER.CELL, 
                status: memberId ? 'occupied' : 'empty', 
                depth: depth,
                styleRefs: styleRefs
            });
        }
    }

    resolveBox(pos1, pos2) {
        let h = this.snap(Math.abs(pos2.y - pos1.y)); 
        let w = this.snap(Math.abs(pos2.x - pos1.x));
        return { x: this.snap(Math.min(pos1.x, pos2.x)), y: this.snap(Math.min(pos1.y, pos2.y)), width: w, height: h };
    }

    resolveAttachment(childLayout, absCellPos, l2ir) {
        const spec = childLayout.spec || {};
        const origin = spec.origin || 'center';
        
        let localOffset = { x: 0, y: 0 };
        if (origin !== 'center') {
            const cellId = `${childLayout.id}-${origin}`;
            const cellPos = l2ir.cells[cellId];
            if (cellPos) {
                localOffset.x = -cellPos.x;
                localOffset.y = -cellPos.y;
            }
        } else {
            const bb = l2ir.layouts[childLayout.id].boundingBox;
            localOffset.x = -this.snap(bb.minX + (bb.maxX - bb.minX) / 2);
            localOffset.y = -this.snap(bb.minY + (bb.maxY - bb.minY) / 2);
        }

        return {
            x: absCellPos.x + localOffset.x,
            y: absCellPos.y + localOffset.y
        };
    }
}

export default L3Resolver;
