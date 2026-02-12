const fs = require('fs');
const order = parseInt(process.argv[2]) || 3;

function rot(n, x, y, rx, ry) {
    if (ry === 0) {
        if (rx === 1) {
            x = n - 1 - x;
            y = n - 1 - y;
        }
        return [y, x];
    }
    return [x, y];
}

function d2xy(n, d) {
    let x = 0, y = 0, t = d;
    for (let s = 1; s < n; s *= 2) {
        let rx = 1 & (Math.floor(t / 2));
        let ry = 1 & (t ^ rx);
        [x, y] = rot(s, x, y, rx, ry);
        x += s * rx;
        y += s * ry;
        t = Math.floor(t / 4);
    }
    return [x, y];
}

const n = Math.pow(2, order); 
const N = n * n;
const nodes = [];
const members = [];

for (let i = 0; i < N; i++) {
    const id = `h${i}`;
    nodes.push({ id, type: 'waypoint', name: id });
    members.push(id);
}

const hilbertPath = [];
for (let d = 0; d < N; d++) {
    const [x, y] = d2xy(n, d);
    const gridIndex = y * n + x;
    const nodeId = `h${gridIndex}`;
    hilbertPath.push(nodeId);
    
    // Inject Semantic Tags for L2 Selection
    const node = nodes.find(node => node.id === nodeId);
    if (node) {
        node.tags = { 
            curve: 'hilbert',
            seq: d,
            label: nodeId
        };
    }
}

const manifest = {
    node: nodes,
    layout: [
        {
            id: 'hilbert-layout',
            pos: { anchor: 'center' },
            spec: { type: 'grid', columns: n, gap: 60, align: 'center' },
            members: members
        }
    ],
    route: [
        {
            id: 'hilbert-curve',
            src: hilbertPath[0],
            dst: hilbertPath[N - 1],
            hops: [
                { 
                    matchTags: { curve: 'hilbert' },
                    orderBy: 'seq',
                    direction: 'asc'
                }
            ],
            spec: { radius: 10, debug: false },
            tags: { color: '#aed581' }
        }
    ]
};

console.log(JSON.stringify(manifest, null, 2));
