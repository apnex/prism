/*
DORMANT: PHASE 2 INFRASTRUCTURE
This component is currently inactive. It is preserved for the future 
Client-Side Interactivity Layer (Phase 2).
*/

/*
OPERATOR provides an API for create, update, and delete of rendered shapes
It interacts directly with PAINTER and has no knowledge of ENGINEER or PLANNER
Does not directly handle DOM objects
Can handle interactivity or listener events for rendering UI visuals not yet committed to ENGINEER/MODEL
*/

// main class
import painterFactory from '../painter/Painter.js';
const painter = painterFactory('canvas');

class Operator {
    constructor() {
        console.log('INIT new { OPERATOR }');
        this.state = {};
    }

    createLink(pos) {
        let id = 'temp-link-' + Math.random();
        console.log('[ OPERATOR ]: createLink');
        return painter.createLine(id, {
            "class": 'link',
            "x1": pos.x,
            "y1": pos.y,
            "x2": pos.x,
            "y2": pos.y
        }, 'links');
    }

    updateLink(id, pos) {
        return painter.updateLine(id, {
            "x2": pos.x,
            "y2": pos.y
        });
    }

    deleteLink(id) {
        return painter.deleteLine(id);
    }

    createNode(id, type, pos, iconset) {
        return painter.createIcon(id, {
            "type": type,
            "class": iconset.icons[type].class.mouseout,
            "x": pos.x,
            "y": pos.y
        }, 'nodes');
    }

    updateNode(id, pos, model) {
        let nodes = model.nodes;
        let links = model.links;
        if(nodes[id]) {
            painter.updateIcon(id, {
                "x": pos.x,
                "y": pos.y
            });
            for(let linkId in nodes[id].links) {
                let link = links[linkId];
                if(link.src == id) {
                    painter.updateLine(link.id, {
                        "x1": pos.x,
                        "y1": pos.y
                    });
                } else {
                    painter.updateLine(link.id, {
                        "x2": pos.x,
                        "y2": pos.y
                    });
                }
            };
            return id;
        }
    }

    deleteNode(id, model) {
        let nodes = model.nodes;
        if (nodes[id]) {
            Object.keys(nodes[id].links).forEach((linkId) => {
                painter.deleteLine(linkId);
            });
        }
        return painter.deleteIcon(id);
    }
}

const createInstance = function() {
    const instance = new Operator();
    return instance;
}

export default createInstance;
