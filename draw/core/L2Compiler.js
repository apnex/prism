/**
 * L2Compiler.js
 * The Recursive Expansion Engine for PRISM v2.
 * Responsibility: Transform L1 Semantic Intent into L2 Symbolic IR.
 * Enforces the Integer Purity Law and the Fractal Law.
 */

class L2Compiler {
    constructor(config = {}) {
        this.registry = config.registry || { blueprints: [] };
        this.blueprints = new Map(this.registry.blueprints.map(b => [b.id, b]));
    }

    /**
     * PASS 1: EXPAND (L1 -> L2)
     * @param {Object} model - The L1 Semantic Model.
     * @returns {Object} symbolicIR - Relative geometric atomics and handles.
     */
    compile(model) {
        console.log('[ L2COMPILER ] Compiling Symbolic IR...');
        const ir = {
            nodes: {},
            templates: {}
        };

        const getEntities = (kind) => (typeof model.get === 'function') ? model.get(kind) : (model[kind] || []);
        const nodes = getEntities('node');

        nodes.forEach(node => {
            const blueprint = this.blueprints.get(node.type);
            if (blueprint) {
                ir.nodes[node.id] = this.expandNode(node, blueprint);
                
                // Track unique blueprints for L4 symbol definition
                if (!ir.templates[node.type]) {
                    ir.templates[node.type] = this.compileTemplate(blueprint);
                }
            } else {
                console.warn(`[ L2COMPILER ] Missing blueprint for type: ${node.type}`);
            }
        });

        return ir;
    }

    /**
     * Compiles a blueprint into a reusable symbolic template.
     */
    compileTemplate(blueprint) {
        const atomics = [];
        this.processComponents(blueprint.components, atomics);
        
        return {
            id: blueprint.id,
            scale: blueprint.scale || 1.0,
            atomics: atomics
        };
    }

    /**
     * Recursively processes components, flattening groups into a single atomic list.
     */
    processComponents(components, targetList, parentId = '') {
        components.forEach(comp => {
            const id = parentId ? `${parentId}/${comp.id}` : comp.id;
            
            if (comp.type === 'group' && comp.components) {
                this.processComponents(comp.components, targetList, id);
            } else if (comp.type.startsWith('atomic:')) {
                const kind = comp.type.split(':')[1];
                const config = Object.assign({}, comp.config);
                if (comp.transform) config.transform = comp.transform; // Capture top-level transform
                
                targetList.push({
                    id: id,
                    kind: kind,
                    config: config,
                    commands: comp.commands || null
                });
            } else if (comp.type === 'ellipse' || comp.type === 'rect' || comp.type === 'circle' || comp.type === 'line') {
                const config = Object.assign({}, comp.config);
                if (comp.transform) config.transform = comp.transform;
                
                targetList.push({
                    id: id,
                    kind: comp.type,
                    config: config,
                    commands: comp.commands || null
                });
            }
        });
    }

    /**
     * Resolves node instance metadata (handles, boundary).
     */
    expandNode(node, blueprint) {
        const expanded = {
            id: node.id,
            type: node.type,
            templateId: blueprint.id,
            boundary: blueprint.boundary,
            handles: {},
            tags: node.tags || {}
        };

        // 1. Resolve and Project Handles
        if (blueprint.exports) {
            Object.keys(blueprint.exports).forEach(handleId => {
                const handlePos = blueprint.exports[handleId];
                
                // If it's the center, no projection needed
                if (handleId === 'center' || (handlePos.x === 0 && handlePos.y === 0)) {
                    expanded.handles[handleId] = { x: 0, y: 0 };
                    return;
                }

                // Project Handle to Boundary
                const projected = this.projectToBoundary(handlePos, blueprint.boundary);
                expanded.handles[handleId] = {
                    x: Math.round(projected.x),
                    y: Math.round(projected.y)
                };
            });
        }

        return expanded;
    }

    /**
     * Projects a relative coordinate to the perimeter of a boundary shape.
     */
    projectToBoundary(pos, boundary) {
        if (!boundary) return pos;

        if (boundary.type === 'circle') {
            const r = boundary.r;
            const dist = Math.sqrt(pos.x * pos.x + pos.y * pos.y);
            if (dist === 0) return pos;
            return {
                x: (pos.x / dist) * r,
                y: (pos.y / dist) * r
            };
        }

        if (boundary.type === 'rect') {
            const w = boundary.w / 2;
            const h = boundary.h / 2;
            const absX = Math.abs(pos.x);
            const absY = Math.abs(pos.y);

            if (absX === 0 && absY === 0) return pos;

            // Simple ray-box intersection from origin
            const scaleX = w / absX;
            const scaleY = h / absY;
            const scale = Math.min(scaleX, scaleY);

            return {
                x: pos.x * scale,
                y: pos.y * scale
            };
        }

        return pos;
    }
}

export default L2Compiler;
