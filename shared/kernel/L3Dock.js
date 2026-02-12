/*
L3Dock.js
Sovereign Logic Module for Cardinal Viewport Docking.
Responsibility: Settles Absolute Origin by aligning Viewport Hooks to Boundary Handles.
v2.1.1: Handle-and-Hook Protocol with Hardened Integer Grounding.
*/

class L3Dock {
    /**
     * Resolves the absolute origin based on Viewport Boundary alignment.
     * @param {Object} pos - Placement Intent { anchor, offset }
     * @param {Object} viewport - Substrate dimensions { w, h }
     * @param {Object} boundingBox - Layout extremes { minX, minY, maxX, maxY }
     * @returns {Object} { x, y } Absolute Origin
     */
    static resolve(pos, viewport, boundingBox = { minX: 0, minY: 0, maxX: 0, maxY: 0 }) {
        const { w, h } = viewport;
        const offset = pos.offset || { x: 0, y: 0 };
        const { minX, minY, maxX, maxY } = boundingBox;
        const SAFETY = 5;
        
        let hook = { x: 0, y: 0 };
        let handle = { x: 0, y: 0 };

        switch (pos.anchor) {
            case 'center':
                hook = { x: w / 2, y: h / 2 };
                handle = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
                break;
            case 'top':
                hook = { x: w / 2, y: SAFETY };
                handle = { x: (minX + maxX) / 2, y: minY };
                break;
            case 'bottom':
                hook = { x: w / 2, y: h - SAFETY };
                handle = { x: (minX + maxX) / 2, y: maxY };
                break;
            case 'left':
                hook = { x: SAFETY, y: h / 2 };
                handle = { x: minX, y: (minY + maxY) / 2 };
                break;
            case 'right':
                hook = { x: w - SAFETY, y: h / 2 };
                handle = { x: maxX, y: (minY + maxY) / 2 };
                break;
            case 'top-left':
                hook = { x: SAFETY, y: SAFETY };
                handle = { x: minX, y: minY };
                break;
            case 'top-right':
                hook = { x: w - SAFETY, y: SAFETY };
                handle = { x: maxX, y: minY };
                break;
            case 'bottom-left':
                hook = { x: SAFETY, y: h - SAFETY };
                handle = { x: minX, y: maxY };
                break;
            case 'bottom-right':
                hook = { x: w - SAFETY, y: h - SAFETY };
                handle = { x: maxX, y: maxY };
                break;
            default:
                // If absolute coordinates are provided, honor them
                if (pos.x !== undefined || pos.y !== undefined) {
                    return { 
                        x: Math.round((pos.x || 0) + (offset.x || 0)), 
                        y: Math.round((pos.y || 0) + (offset.y || 0)) 
                    };
                }
                // Sovereign Default: Ground missing anchors in Viewport Center
                return { 
                    x: Math.round(w / 2 + offset.x), 
                    y: Math.round(h / 2 + offset.y) 
                };
        }

        return {
            x: Math.round(hook.x - handle.x + offset.x),
            y: Math.round(hook.y - handle.y + offset.y)
        };
    }
}

export default L3Dock;
