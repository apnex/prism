/*
Analyzer.js
Geometric Intelligence Engine for the OIS.
Processes L2 Geometric State to detect fidelity violations.
Ruleset derived from KMS-VIL-CHARTER.
*/

class Analyzer {
    constructor() {
        this.config = {
            collisionThreshold: 100, // px center-to-center
            gridSize: 50
        };
    }

    /**
     * Audit the current L2 state.
     * @param {Object} l2 - The Geometric state to analyze.
     * @returns {Array} List of violations.
     */
    audit(l2) {
        console.log('[ ANALYZER ] Auditing L2 Geometric State...');
        const violations = [];

        // 1. [VIL-001] Node Collision Detection
        this.checkCollisions(l2.nodes, violations);

        // 2. [VIL-002] Grid Integrity (Warnings only for now)
        this.checkGridSnap(l2.nodes, l2.zones, violations);

        // 3. [VIL-004] Boundary Violations
        this.checkBoundaries(l2.nodes, l2.zones, violations);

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
                        message: `Node Collision detected: ${n1.id} and ${n2.id} are overlapping.`,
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
                violations.push({
                    code: 'VIL-002',
                    severity: 'WARNING',
                    message: `Node ${n.id} is not snapped to ${gs}px grid.`,
                    entities: [n.id],
                    data: { pos: { x: n.x, y: n.y } }
                });
            }
        });
    }

    checkBoundaries(nodes, zones, violations) {
        nodes.forEach(n => {
            zones.forEach(z => {
                const isInside = (
                    n.x > z.x && 
                    n.x < (z.x + z.width) && 
                    n.y > z.y && 
                    n.y < (z.y + z.height)
                );

                // Detect nodes that are dangerously close to boundaries
                const padding = 20;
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
                        message: `Node ${n.id} is dangerously close to Zone ${z.id} boundary.`,
                        entities: [n.id, z.id]
                    });
                }
            });
        });
    }
}

export default Analyzer;
