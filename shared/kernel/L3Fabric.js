/*
L3Fabric.js
Layer 3.4: Integrity Fabric.
Responsibility: Isomorphic Merkle Hashing (Recursive Viewport-Agnostic Islands).
v3.0.0: Merkle Island Convergence.
*/

import L3Integrity from './L3Integrity.js';

class L3Fabric {
    /**
     * Calculates the Triple-Root Merkle Hash for the L3 IR.
     * Implements recursive Merkle Islands to ensure viewport-agnostic symmetry.
     */
    static calculate(l3ir, substrate) {
        // 1. Root: Vars
        const varsHash = L3Integrity.hash(l3ir.vars || {});

        // 2. Root: Styles
        const stylesHash = L3Integrity.hash(l3ir.styles || {});

        // 3. Root: Geometry (The Manifold)
        const geo = l3ir.geometry || {};
        
        // Collection-level Islands (Identifies WHERE drift occurs)
        const collectionHashes = {
            nodes: L3Integrity.hash(geo.nodes || []),
            links: L3Integrity.hash(geo.links || []),
            routes: L3Integrity.hash(geo.routes || []),
            zones: L3Integrity.hash(geo.zones || []),
            groups: L3Integrity.hash(geo.groups || []),
            cells: L3Integrity.hash(geo.cells || []),
            layouts: L3Integrity.hash(geo.layouts || [])
        };

        // Viewport-Agnostic Structural Islands (Identifies HOW drift occurs)
        const structuralIslands = [];
        (geo.layouts || []).forEach(layout => {
            if (!substrate.memberToParent.has(layout.id)) {
                structuralIslands.push({
                    id: layout.id,
                    hash: L3Fabric.hashLayoutRecursive(layout.id, l3ir, substrate)
                });
            }
        });
        structuralIslands.sort((a, b) => a.id.localeCompare(b.id));

        const geometryHash = L3Integrity.hash({
            collections: collectionHashes,
            structure: structuralIslands
        });

        // 4. Master Root
        const rootHash = L3Integrity.hash({
            vars: varsHash,
            styles: stylesHash,
            geometry: geometryHash
        });

        return {
            root: rootHash,
            vars: varsHash,
            styles: stylesHash,
            geometry: geometryHash,
            islands: {
                collections: collectionHashes,
                structure: structuralIslands
            }
        };
    }

    /**
     * Recursively calculates the signature of a Layout and its nested branches.
     */
    static hashLayoutRecursive(layoutId, l3ir, substrate) {
        const layout = l3ir.geometry.layouts.find(l => l.id === layoutId);
        if (!layout) return null;

        const localState = {
            id: layout.id,
            cells: [],
            nodes: [],
            zones: []
        };

        const cellIds = substrate.getImmediateChildren(layoutId);
        cellIds.forEach(cId => {
            const cell = l3ir.geometry.cells.find(c => c.id === cId);
            if (cell) {
                const cellEntry = {
                    id: cell.id,
                    rx: cell.x - layout.x, 
                    ry: cell.y - layout.y, 
                    status: cell.status,
                    branchHashes: []
                };

                const cellMembers = substrate.getImmediateChildren(cId);
                cellMembers.forEach(mId => {
                    if (l3ir.geometry.layouts.find(l => l.id === mId)) {
                        cellEntry.branchHashes.push(L3Fabric.hashLayoutRecursive(mId, l3ir, substrate));
                    }
                });
                localState.cells.push(cellEntry);
            }
        });

        localState.cells.forEach(c => {
            const cellMembers = substrate.getImmediateChildren(c.id);
            cellMembers.forEach(mId => {
                const node = l3ir.geometry.nodes.find(n => n.id === mId);
                if (node) {
                    localState.nodes.push({
                        id: node.id,
                        rx: node.x - layout.x,
                        ry: node.y - layout.y,
                        styleRefs: node.styleRefs
                    });
                }
            });
        });

        (l3ir.geometry.zones || []).forEach(zone => {
            if (zone.layoutId === layout.id) {
                localState.zones.push({
                    id: zone.id,
                    rx: zone.x - layout.x,
                    ry: zone.y - layout.y,
                    rw: zone.width,
                    rh: zone.height
                });
            }
        });

        localState.cells.sort((a, b) => a.id.localeCompare(b.id));
        localState.nodes.sort((a, b) => a.id.localeCompare(b.id));
        localState.zones.sort((a, b) => a.id.localeCompare(b.id));

        return L3Integrity.hash(localState);
    }
}

export default L3Fabric;
