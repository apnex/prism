/*
L3Substrate.js
Layer 3.1: Topology Substrate.
Responsibility: Maintaining environment-agnostic adjacency planes (H, T, S).
v1.0.0: Sovereign Pivot from L2Graph.
*/

class L3Substrate {
    constructor() {
        this.clear();
    }

    clear() {
        // H-Plane: Structural Hierarchy (containment)
        this.parentToMembers = new Map();
        this.memberToParent = new Map();

        // T-Plane: Relational Topology (connectivity)
        this.nodeToPaths = new Map();
        this.pathToNodes = new Map();

        // S-Plane: Semantic/Logical Grouping
        this.groupToMembers = new Map();
        this.memberToGroups = new Map();
        this.layoutToZones = new Map();
    }

    registerContainment(parentId, memberId) {
        if (!this.parentToMembers.has(parentId)) this.parentToMembers.set(parentId, new Set());
        this.parentToMembers.get(parentId).add(memberId);
        this.memberToParent.set(memberId, parentId);
    }

    registerRelation(nodeId, pathId) {
        if (!this.nodeToPaths.has(nodeId)) this.nodeToPaths.set(nodeId, new Set());
        this.nodeToPaths.get(nodeId).add(pathId);
        if (!this.pathToNodes.has(pathId)) this.pathToNodes.set(pathId, new Set());
        this.pathToNodes.get(pathId).add(nodeId);
    }

    registerGroupMembership(groupId, memberId) {
        if (!this.groupToMembers.has(groupId)) this.groupToMembers.set(groupId, new Set());
        this.groupToMembers.get(groupId).add(memberId);
        if (!this.memberToGroups.has(memberId)) this.memberToGroups.set(memberId, new Set());
        this.memberToGroups.get(memberId).add(groupId);
    }

    registerZone(layoutId, zoneId) {
        if (!this.layoutToZones.has(layoutId)) this.layoutToZones.set(layoutId, new Set());
        this.layoutToZones.get(layoutId).add(zoneId);
    }

    remove(id) {
        const parentId = this.memberToParent.get(id);
        if (parentId) {
            this.parentToMembers.get(parentId)?.delete(id);
            this.memberToParent.delete(id);
        }
        this.parentToMembers.delete(id);

        const paths = this.nodeToPaths.get(id);
        if (paths) {
            paths.forEach(p => this.pathToNodes.get(p)?.delete(id));
            this.nodeToPaths.delete(id);
        }
        const nodes = this.pathToNodes.get(id);
        if (nodes) {
            nodes.forEach(n => this.nodeToPaths.get(n)?.delete(id));
            this.pathToNodes.delete(id);
        }

        const groups = this.memberToGroups.get(id);
        if (groups) {
            groups.forEach(g => this.groupToMembers.get(g)?.delete(id));
            this.memberToGroups.delete(id);
        }
        this.groupToMembers.delete(id);
        this.layoutToZones.delete(id);
    }

    getImmediateChildren(id) {
        return this.parentToMembers.get(id) || new Set();
    }

    getStructuralDescendants(id, depth = 0) {
        const results = new Set();
        const members = this.parentToMembers.get(id);
        if (members) {
            members.forEach(m => {
                results.add(m);
                this.getStructuralDescendants(m, depth + 1).forEach(child => results.add(child));
            });
        }
        return results;
    }

    getRelationalAdjacents(nodeId) {
        return this.nodeToPaths.get(nodeId) || new Set();
    }

    getLogicalGroups(memberId) {
        return this.memberToGroups.get(memberId) || new Set();
    }

    getZones(layoutId) {
        return this.layoutToZones.get(layoutId) || new Set();
    }

    /**
     * Metabolic Ripple Logic: Island-Wide Bidirectional Traversal.
     */
    getAffectedEntities(targetId, kind) {
        const dirty = new Set();
        const seen = new Set();
        const queue = [{ id: targetId, kind: kind }];

        while (queue.length > 0) {
            const { id, kind } = queue.shift();
            if (seen.has(id)) continue;
            seen.add(id);
            dirty.add(id);

            // 1. H-Plane (Structural)
            this.getImmediateChildren(id).forEach(cid => {
                const nextKind = cid.includes('-c') ? 'cell' : 'node';
                queue.push({ id: cid, kind: nextKind });
            });
            const parentId = this.memberToParent.get(id);
            if (parentId) {
                const nextKind = parentId.startsWith('layout-') ? 'layout' : 'cell';
                queue.push({ id: parentId, kind: nextKind });
            }

            // 2. T-Plane (Relational)
            if (kind === 'node') {
                this.getRelationalAdjacents(id).forEach(pid => queue.push({ id: pid, kind: 'route' }));
            } else if (kind === 'route' || kind === 'link') {
                const terminals = this.pathToNodes.get(id);
                if (terminals) terminals.forEach(nid => queue.push({ id: nid, kind: 'node' }));
            }

            // 3. S-Plane (Semantic)
            if (kind === 'node' || kind === 'cell') {
                this.getLogicalGroups(id).forEach(gid => queue.push({ id: gid, kind: 'group' }));
            } else if (kind === 'group' || kind === 'zone') {
                const members = this.groupToMembers.get(id);
                if (members) members.forEach(mid => {
                    const nextKind = mid.includes('-c') ? 'cell' : 'node';
                    queue.push({ id: mid, kind: nextKind });
                });
            }
            if (kind === 'layout') {
                this.getZones(id).forEach(zid => queue.push({ id: zid, kind: 'zone' }));
            }
        }
        return dirty;
    }
}

export default L3Substrate;
