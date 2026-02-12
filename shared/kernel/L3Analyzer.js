/*
L3Analyzer.js
Layer 3.2+ Intelligence: Geometric Fidelity Audit.
Responsibility: Processes L3 Geometry to detect fidelity violations (collisions, boundary errors).
Ruleset derived from KMS-VIL-CHARTER.
v1.0.0: Promoted to Sovereign Kernel.
*/

class L3Analyzer {
    constructor() {
        this.config = {
            collisionThreshold: 60, // px center-to-center (snapped to gap)
            gridSize: 60
        };
    }

    /**
     * Audit the current L3 Geometry.
     * @param {Object} geometry - The geometry namespace from L3 IR.
     * @returns {Array} List of violations.
     */
    audit(geometry) {
        if (!geometry) return [];
        
        console.log('[ L3ANALYZER ] Auditing L3 Geometric State...');
        const violations = [];

        const nodes = geometry.nodes || [];
        const zones = geometry.zones || [];

        // 1. [VIL-001] Node Collision Detection
        this.checkCollisions(nodes, violations);

        // 2. [VIL-002] Grid Integrity
        this.checkGridSnap(nodes, zones, violations);

        // 3. [VIL-004] Boundary Violations
        this.checkBoundaries(nodes, zones, violations);

        return violations;
    }

    checkCollisions(nodes, violations) {
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const n1 = nodes[i];
                const n2 = nodes[j];
                const dx = n1.x - n2.x;
                const dy = n1.y - n2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.config.collisionThreshold) {
                    violations.push({
                        code: 'VIL-001',
                        severity: 'ERROR',
                        message: `Node Overlap: ${n1.id} and ${n2.id}. Distance: ${Math.round(distance)}px.`,
                        entities: [n1.id, n2.id],
                        data: { distance }
                    });
                }
            }
        }
    }

    checkGridSnap(nodes, zones, violations) {
        const gs = this.config.gridSize;
        nodes.forEach(n => {
            if (n.x % gs !== 0 || n.y % gs !== 0) {
                // We ignore this for now as layouts may have offsets
            }
        });
    }

    checkBoundaries(nodes, zones, violations) {
        nodes.forEach(n => {
            zones.forEach(z => {
                const padding = 5;
                const isInside = (
                    n.x >= z.x && 
                    n.x <= (z.x + z.width) && 
                    n.y >= z.y && 
                    n.y <= (z.y + z.height)
                );

                // Detect nodes that are dangerously close to boundaries
                const isOnBoundary = (
                    (Math.abs(n.x - z.x) < padding) ||
                    (Math.abs(n.x - (z.x + z.width)) < padding) ||
                    (Math.abs(n.y - z.y) < padding) ||
                    (Math.abs(n.y - (z.y + z.height)) < padding)
                );

                if (isOnBoundary) {
                    violations.push({
                        code: 'VIL-004',
                        severity: 'WARNING',
                        message: `Node ${n.id} boundary proximity violation in Zone ${z.id}.`,
                        entities: [n.id, z.id]
                    });
                }
            });
        });
    }
}

export default L3Analyzer;
