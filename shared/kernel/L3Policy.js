/*
L3Policy.js
Sovereign Policy Engine for L2->L3 Transition.
Responsibility: Enforces existence constraints and connectivity validity.
v1.1.0: Symbolic Hardening (Route filtering moved to L2).
*/

class L3Policy {
    /**
     * Filter Nodes based on Strict Occupancy.
     */
    static filterNodes(l2nodes, substrate, cellOverrides) {
        return Object.values(l2nodes).filter(node => {
            const cellId = substrate.memberToParent.get(node.id);
            return cellId && cellOverrides[cellId];
        });
    }

    /**
     * Filter Links based on Terminal Existence.
     */
    static filterLinks(links, resolvedNodes) {
        return links.filter(link => {
            return resolvedNodes[link.src] && resolvedNodes[link.dst];
        });
    }
}

export default L3Policy;
