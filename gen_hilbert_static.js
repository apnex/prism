const fs = require('fs');
const order = 2;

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
    nodes.push({ id, type: 'waypoint', name: id, tags: { label: id } });
    members.push(id);
}

const hilbertPath = [];
for (let d = 0; d < N; d++) {
    const [x, y] = d2xy(n, d);
    const gridIndex = y * n + x;
    hilbertPath.push(`h${gridIndex}`);
}

const manifest = {
    node: nodes,
    layout: [
        {
            id: 'hilbert-layout',
            pos: { anchor: 'center' },
            spec: { type: 'grid', columns: n, gap: 120, align: 'center' },
            members: members
        }
    ],
    route: [
        {
            id: 'hilbert-curve-static',
            src: hilbertPath[0],
            dst: hilbertPath[N - 1],
            hops: hilbertPath.slice(1, -1),
            spec: { radius: 10, strict: true },
            tags: { color: '#aed581' }
        }
    ]
};

console.log(JSON.stringify(manifest, null, 2));
