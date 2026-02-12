/*
L3PathFinder.js
The mathematical kernel for Organic Multi-Hop Routing.
Responsibility: Resolves topological vectors into integer-perfect Bezier paths.
v1.2.1: Full Merkle-Symmetric Pathing with High-Fidelity Debug Handles.
*/

class L3PathFinder {
    constructor() {
        this.defaultRadius = 21; 
    }

    resolve(points, radii, config = {}) {
        if (!points || points.length < 2) return { d: '', corners: [], debugPoints: [] };
        
        const close = config.close || false;
        const len = points.length;
        const corners = [];
        const debugPoints = [];

        const isCollinear = (p1, p2, p3) => {
            const area = p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y);
            return Math.abs(area) < 0.1;
        };

        if (close) {
            for (let i = 0; i < len; i++) {
                const prev = points[(i - 1 + len) % len];
                const curr = points[i];
                const next = points[(i + 1) % len];
                const activeRadius = radii[i];
                
                const c = this.getCornerData(prev, curr, next, activeRadius);
                corners.push(c);

                debugPoints.push({ id: `v${i}`, ...curr, type: 'vertex' });
                debugPoints.push({ id: `in${i}`, ...c.p1, type: 'entry' });
                debugPoints.push({ id: `out${i}`, ...c.p2, type: 'exit' });
            }

            const lastCorner = corners[len - 1];
            let d = `M ${Math.round(lastCorner.p2.x)} ${Math.round(lastCorner.p2.y)}`;

            for (let i = 0; i < len; i++) {
                const c = corners[i];
                const prev = points[(i - 1 + len) % len];
                const next = points[(i + 1) % len];
                
                if (isCollinear(prev, points[i], next)) {
                    d += ` L ${Math.round(points[i].x)} ${Math.round(points[i].y)}`;
                } else {
                    d += ` L ${Math.round(c.p1.x)} ${Math.round(c.p1.y)} Q ${Math.round(points[i].x)} ${Math.round(points[i].y)} ${Math.round(c.p2.x)} ${Math.round(c.p2.y)}`;
                }
            }
            d += ' Z';
            return { d, corners, debugPoints };

        } else {
            // 1. Start Point (On Boundary)
            const startPoint = this.getPointOnSegment(points[0], points[1], radii[0]);
            debugPoints.push({ id: 'start', ...startPoint, type: 'terminal' });
            let d = `M ${Math.round(startPoint.x)} ${Math.round(startPoint.y)}`;
            
            // 2. Intermediate Nodes
            for (let i = 1; i < len - 1; i++) {
                const curr = points[i];
                const prev = points[i-1];
                const next = points[i+1];
                const activeRadius = radii[i];
                
                debugPoints.push({ id: `v${i}`, ...curr, type: 'vertex' });

                const c = this.getCornerData(prev, curr, next, activeRadius);
                corners.push(c);

                debugPoints.push({ id: `in${i}`, ...c.p1, type: 'entry' });
                debugPoints.push({ id: `out${i}`, ...c.p2, type: 'exit' });

                if (isCollinear(prev, curr, next)) {
                    d += ` L ${Math.round(curr.x)} ${Math.round(curr.y)}`;
                } else {
                    d += ` L ${Math.round(c.p1.x)} ${Math.round(c.p1.y)} Q ${Math.round(curr.x)} ${Math.round(curr.y)} ${Math.round(c.p2.x)} ${Math.round(c.p2.y)}`;
                }
            }
            
            // 3. End Point (On Boundary)
            const endPoint = this.getPointOnSegment(points[len - 1], points[len - 2], radii[len - 1]);
            debugPoints.push({ id: 'end', ...endPoint, type: 'terminal' });
            d += ` L ${Math.round(endPoint.x)} ${Math.round(endPoint.y)}`;
            
            return { d, corners, debugPoints };
        }
    }

    getCornerData(prev, curr, next, radius) {
        const p1 = this.getPointOnSegment(curr, prev, radius);
        const p2 = this.getPointOnSegment(curr, next, radius);
        return { p1, p2 };
    }

    getPointOnSegment(p1, p2, dist) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const totalDist = Math.sqrt(dx * dx + dy * dy);
        if (totalDist === 0) return p1;
        const actualDist = Math.min(dist, totalDist / 2);
        const res = {
            x: p1.x + (dx / totalDist) * actualDist,
            y: p1.y + (dy / totalDist) * actualDist
        };
        console.log(`[ PATH ] Segment: dist=${dist} total=${Math.round(totalDist)} moved=${Math.round(actualDist)} Result: (${Math.round(res.x)},${Math.round(res.y)})`);
        return res;
    }
}

export default new L3PathFinder();
