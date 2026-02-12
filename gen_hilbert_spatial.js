const fs = require('fs');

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

const n = 8; // Order 3 -> 8x8 grid
const N = n * n;
const nodes = [];

// 1. Create Nodes
for (let i = 0; i < N; i++) {
    const id = `h${i}`;
    const name = `wp-${i.toString().padStart(2, '0')}`; // DNS Compliant Name
    nodes.push({ id, name, type: 'waypoint', tags: { curve: 'hilbert', seq: i, label: name } });
}

// 2. Generate Spatial Mapping (Hilbert Index -> Grid Coordinate)
// We need to place node 'h0' at the grid cell corresponding to d=0, 'h1' at d=1, etc.
// The Grid Layout fills Row-Major: (0,0), (1,0), (2,0)...
// So we need to construct the 'members' array such that at index (y*n + x), we place the node that *should* be there.

const gridMap = new Array(N).fill(null); // The physical grid slots

for (let d = 0; d < N; d++) {
    const [x, y] = d2xy(n, d); // Get coordinates for the d-th node in the sequence
    const gridIndex = y * n + x; // Convert to row-major index
    gridMap[gridIndex] = nodes[d].name; // Use the Name (wp-00) not the ID (h0)
}

const manifest = {
    node: nodes,
    layout: [
        {
            id: 'hilbert-layout',
            name: 'hilbert-grid',
            pos: { anchor: 'center', offset: { x: 0, y: 0 } },
            spec: { type: 'grid', columns: n, gap: 60, align: 'center' },
            members: gridMap // Spatially re-ordered members
        }
    ],
    route: [
        {
            id: 'hilbert-curve',
            name: 'main-curve',
            // Use names for terminals
            src: nodes[0].name,
            dst: nodes[N - 1].name,
            hops: [
                { 
                    matchTags: { curve: 'hilbert' },
                    orderBy: 'seq', // Connect wp-00 to wp-01...
                    direction: 'asc'
                }
            ],
            spec: { radius: 15, debug: true },
            tags: { color: '#aed581' }
        }
    ]
};

console.log(JSON.stringify(manifest, null, 2));
