/*
Blueprints.js
Programmable DNA for PRISM Entities.
Strictly decoupled from styling. Relies on VIL classes in Theme.js.
*/

const Blueprints = {
    'host': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { 
                type: 'path', 
                class: 'solid', 
                d: 'M3 0 L72 0 Q75 0 75 3 L75 52 Q75 55 72 55 L48 55 Q45 55 45 58 L45 62 Q45 65 48 65 L72 65 Q75 65 75 68 L75 72 Q75 75 72 75 L3 75 Q0 75 0 72 L0 68 Q0 65 3 65 L27 65 Q30 65 30 62 L30 58 Q30 55 27 55 L3 55 Q0 55 0 52 L0 3 Q0 0 3 0 Z',
                transform: 'translate(-38.5,-38.5)',
                'stroke-width': 0.2
            },
            { 
                type: 'path', 
                class: 'hollow', 
                d: 'M8 5 L67 5 Q70 5 70 8 L70 47 Q70 50 67 50 L8 50 Q5 50 5 47 L5 8 Q5 5 8 5 Z',
                transform: 'translate(-38.5,-38.5)',
                'stroke-width': 2
            }
        ]
    },
    'server': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { type: 'rect', class: 'hollow', x: -24, y: -24, width: 48, height: 48, rx: '4px', 'stroke-width': 7 },
            { type: 'rect', class: 'solid', x: -12, y: -12, width: 24, height: 24, rx: '4px', 'stroke-width': 0.2 },
            { type: 'line', class: 'hollow', x1: 24, y1: -12, x2: 37, y2: -12, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: 24, y1: 0, x2: 37, y2: 0, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: 24, y1: 12, x2: 37, y2: 12, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: -37, y1: -12, x2: -24, y2: -12, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: -37, y1: 0, x2: -24, y2: 0, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: -37, y1: 12, x2: -24, y2: 12, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: -12, y1: 24, x2: -12, y2: 37, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: 0, y1: 24, x2: 0, y2: 37, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: 12, y1: 24, x2: 12, y2: 37, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: -12, y1: -37, x2: -12, y2: -24, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: 0, y1: -37, x2: 0, y2: -24, 'stroke-width': 7 },
            { type: 'line', class: 'hollow', x1: 12, y1: -37, x2: 12, y2: -24, 'stroke-width': 7 }
        ]
    },
    'router': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-5,-12) rotate(90 5 12)', 'stroke-width': 0.2 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-5,-12) rotate(180 5 12)', 'stroke-width': 0.2 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-5,-12) rotate(270 5 12)', 'stroke-width': 0.2 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-5,-12)', 'stroke-width': 0.2 },
            { type: 'ellipse', class: 'hollow', transform: 'rotate(45 0 0)', rx: 35, ry: 10, 'stroke-width': 5 },
            { type: 'ellipse', class: 'hollow', transform: 'rotate(-45 0 0)', rx: 35, ry: 10, 'stroke-width': 5 },
            { type: 'circle', class: 'hollow', r: 15, 'stroke-width': 5 }
        ]
    },
    'loadbalancer': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-5,-12) rotate(45 5 12)', 'stroke-width': 0.2 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-5,-12) rotate(-45 5 12)', 'stroke-width': 0.2 },
            { type: 'line', class: 'hollow', x1: -40, y1: 0, x2: 0, y2: 0, 'stroke-width': 10 },
            { type: 'circle', class: 'hollow', r: 15, 'stroke-width': 5 },
            { type: 'circle', class: 'solid', r: 10, cx: -40, 'stroke-width': 0.2 }
        ]
    },
    'vxlan': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-14,-34.5)', 'stroke-width': 0.2 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-14,-4.5)', 'stroke-width': 0.2 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-14,-34.5) rotate(180 0 12) translate(-28,-15)', 'stroke-width': 0.2 },
            { type: 'path', class: 'solid', d: 'M2 8 L38 8 Q40 8 40 6 L40 2 Q40 0 42 1 L54 11 Q56 12 54 13 L42 23 Q40 24 40 22 L40 18 Q40 16 38 16 L2 16 Q0 16 0 14 L0 10 Q0 8 2 8 Z', transform: 'translate(-14,-34.5) rotate(180 0 12) translate(-28,-45)', 'stroke-width': 0.2 }
        ]
    },
    'firewall': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { type: 'rect', class: 'solid', x: -45, y: -35, width: 20, height: 20, rx: '4px', 'stroke-width': 0.2 },
            { type: 'rect', class: 'solid', x: -20, y: -35, width: 40, height: 20, rx: '4px', 'stroke-width': 0.2 },
            { type: 'rect', class: 'solid', x: 25, y: -35, width: 20, height: 20, rx: '4px', 'stroke-width': 0.2 },
            { type: 'rect', class: 'solid', x: -45, y: -10, width: 42, height: 20, rx: '4px', 'stroke-width': 0.2 },
            { type: 'rect', class: 'solid', x: 3, y: -10, width: 42, height: 20, rx: '4px', 'stroke-width': 0.2 },
            { type: 'rect', class: 'solid', x: -45, y: 15, width: 20, height: 20, rx: '4px', 'stroke-width': 0.2 },
            { type: 'rect', class: 'solid', x: -20, y: 15, width: 40, height: 20, rx: '4px', 'stroke-width': 0.2 },
            { type: 'rect', class: 'solid', x: 25, y: 15, width: 20, height: 20, rx: '4px', 'stroke-width': 0.2 }
        ]
    },
    'waypoint': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { type: 'circle', class: 'hollow', r: 20, 'stroke-width': 2 }
        ]
    },
    'smart-node': {
        transform: 'scale(0.3)',
        shapes: [
            { type: 'circle', class: 'outline', r: 70, 'stroke-width': 7 },
            { type: 'rect', class: 'solid', x: -20, y: -20, width: 40, height: 40, rx: '4px', 'stroke-width': 0.2 },
            { type: 'circle', r: 15, cx: 50, cy: -50, style: { fill: 'var(--status-color, #888)' } }
        ]
    }
};

export default Blueprints;
