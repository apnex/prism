/**
 * PathResolver.js
 * The mathematical kernel for Organic Multi-Hop Routing.
 * v4.5: Redundancy-Free & Bit-Perfect Closure.
 */

class PathResolver {
    constructor() {
        this.defaultRadius = 21; 
    }

    resolve(points, config = {}) {
        if (!points || points.length < 2) return { d: '', corners: [] };
        
        const radius = config.radius || this.defaultRadius;
        const bRadius = config.bRadius || 21; 
        const close = config.close || false;
        const len = points.length;
        const corners = [];

        if (close) {
            // 1. Calculate all corner data first
            for (let i = 0; i < len; i++) {
                const prev = points[(i - 1 + len) % len];
                const curr = points[i];
                const next = points[(i + 1) % len];
                corners.push(this.getCornerData(prev, curr, next, radius, bRadius));
            }

            // 2. Build path: Start at the EXIT of the last node (Node-5)
            const lastCorner = corners[len - 1];
            let d = `M ${Math.round(lastCorner.p2.x)} ${Math.round(lastCorner.p2.y)}`;

            // 3. Move to Node-1 and draw its corner, then Node-2, etc.
            for (let i = 0; i < len; i++) {
                const c = corners[i];
                // Line to the start of this corner, then the curve
                d += ` L ${Math.round(c.p1.x)} ${Math.round(c.p1.y)} Q ${Math.round(points[i].x)} ${Math.round(points[i].y)} ${Math.round(c.p2.x)} ${Math.round(c.p2.y)}`;
            }
            d += ' Z';
            return { d, corners };

        } else {
            // Linear Path logic remains same but hardened
            const startPoint = this.getPointOnSegment(points[0], points[1], bRadius);
            let d = `M ${Math.round(startPoint.x)} ${Math.round(startPoint.y)}`;
            
            for (let i = 1; i < len - 1; i++) {
                const c = this.getCornerData(points[i-1], points[i], points[i+1], radius, bRadius);
                d += ` L ${Math.round(c.p1.x)} ${Math.round(c.p1.y)} Q ${Math.round(points[i].x)} ${Math.round(points[i].y)} ${Math.round(c.p2.x)} ${Math.round(c.p2.y)}`;
                corners.push(c);
            }
            
            const endPoint = this.getPointOnSegment(points[len - 1], points[len - 2], bRadius);
            d += ` L ${Math.round(endPoint.x)} ${Math.round(endPoint.y)}`;
            return { d, corners };
        }
    }

    getCornerData(prev, curr, next, radius, bRadius) {
        // Entry/Exit points for the actual curve
        const p1 = this.getPointOnSegment(curr, prev, radius);
        const p2 = this.getPointOnSegment(curr, next, radius);
        
        // Entry/Exit points for debug handles (always on the r:21 perimeter)
        const h1 = this.getPointOnSegment(curr, prev, bRadius);
        const h2 = this.getPointOnSegment(curr, next, bRadius);

        return { p1, p2, h1, h2 };
    }

    getPointOnSegment(p1, p2, dist) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const totalDist = Math.sqrt(dx * dx + dy * dy);
        if (totalDist === 0) return p1;
        const actualDist = Math.min(dist, totalDist / 2);
        return {
            x: p1.x + (dx / totalDist) * actualDist,
            y: p1.y + (dy / totalDist) * actualDist
        };
    }
}

export default new PathResolver();
