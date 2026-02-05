/**
 * VXLAN Path Generator
 * Generates 100% integer-perfect interleaved arrows.
 */

const generateArrow = (xOff, yOff, dir) => {
    const scale = dir === 'left' ? -1 : 1;
    
    // Base coordinates for a right-pointing arrow centered on (0,0)
    // Shaft width 8, Head width 20, Total length 52
    const base = [
        ["M", 0, 4],
        ["L", 36, 4],
        ["Q", 38, 4, 38, 6],
        ["L", 38, 10],
        ["Q", 38, 12, 40, 11],
        ["L", 52, 1],
        ["Q", 53, 0, 52, -1],
        ["L", 40, -11],
        ["Q", 38, -12, 38, -10],
        ["L", 38, -6],
        ["Q", 38, -4, 36, -4],
        ["L", 0, -4],
        ["Q", -2, -4, -2, -2],
        ["L", -2, 2],
        ["Q", -2, 4, 0, 4],
        ["Z"]
    ];

    return base.map(cmd => {
        const type = cmd[0];
        if (type === 'Z') return [type];
        const newCmd = [type];
        for (let i = 1; i < cmd.length; i += 2) {
            newCmd.push(Math.round(cmd[i] * scale + xOff));
            newCmd.push(Math.round(cmd[i+1] + yOff));
        }
        return newCmd;
    });
};

const R1 = generateArrow(-10, -24, 'right');
const L1 = generateArrow(10, -8, 'left');
const R2 = generateArrow(-10, 8, 'right');
const L2 = generateArrow(10, 24, 'left');

console.log('R1:', JSON.stringify(R1));
console.log('L1:', JSON.stringify(L1));
console.log('R2:', JSON.stringify(R2));
console.log('L2:', JSON.stringify(L2));
