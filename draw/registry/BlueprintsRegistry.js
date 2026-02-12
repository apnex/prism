/**
 * BlueprintsRegistry.js
 * Full-Fidelity Object-Pure Edition (v6.0).
 * Implements Tier 1: Default Visual Directives.
 */

const BlueprintsRegistry = {
  "blueprints": [
    {
      "id": "host",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "styleInterface": ["icon-color", "pulse-speed"],
      "defaultProps": {
        "icon-color": "$icon"
      },
      "components": [
        { "id": "outline", "kind": "circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { 
          "id": "chassis", "kind": "path", "config": { "class": "hollow", "stroke-width": 7 },
          "commands": [ ["M", -35, -38], ["L", 34, -38], ["Q", 38, -38, 38, -35], ["L", 38, 14], ["Q", 38, 17, 34, 17], ["L", 10, 17], ["Q", 7, 17, 7, 20], ["L", 7, 24], ["Q", 7, 27, 10, 27], ["L", 34, 27], ["Q", 38, 27, 38, 30], ["L", 38, 34], ["Q", 38, 38, 34, 38], ["L", -35, 38], ["Q", -38, 38, -38, 34], ["L", -38, 30], ["Q", -38, 27, -35, 27], ["L", -11, 27], ["Q", -8, 27, -8, 24], ["L", -8, 20], ["Q", -8, 17, -11, 17], ["L", -35, 17], ["Q", -38, 17, -38, 14], ["L", -38, -35], ["Q", -38, -38, -35, -38], ["Z"] ]
        }
      ],
      "ports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "router",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "styleInterface": ["icon-color", "pulse-speed"],
      "defaultProps": {
        "icon-color": "$icon"
      },
      "components": [
        { "id": "outline", "kind": "circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "e1", "kind": "ellipse", "config": { "rx": 35, "ry": 10, "class": "hollow", "transform": "rotate(45 0 0)", "stroke-width": 5 } },
        { "id": "e2", "kind": "ellipse", "config": { "rx": 35, "ry": 10, "class": "hollow", "transform": "rotate(-45 0 0)", "stroke-width": 5 } },
        { "id": "a-n", "kind": "path", "config": { "class": "solid" }, "commands": [["M",-4,0],["L",-4,-36],["Q",-4,-38,-6,-38],["L",-10,-38],["Q",-12,-38,-11,-40],["L",-1,-52],["Q",0,-53,1,-52],["L",11,-40],["Q",12,-38,10,-38],["L",6,-38],["Q",4,-38,4,-36],["L",4,0],["Q",4,2,2,2],["L",-2,2],["Q",-4,2,-4,0],["Z"]] },
        { "id": "a-s", "kind": "path", "config": { "class": "solid" }, "commands": [["M",4,0],["L",4,36],["Q",4,38,6,38],["L",10,38],["Q",12,38,11,40],["L",1,52],["Q",0,53,-1,52],["L",-11,40],["Q",-12,38,-10,38],["L",-6,38],["Q",-4,38,-4,36],["L",-4,0],["Q",-4,-2,-2,-2],["L",2,-2],["Q",4,-2,4,0],["Z"]] },
        { "id": "a-e", "kind": "path", "config": { "class": "solid" }, "commands": [["M",0,4],["L",36,4],["Q",38,4,38,6],["L",38,10],["Q",38,12,40,11],["L",52,1],["Q",53,0,52,-1],["L",40,-11],["Q",38,-12,38,-10],["L",38,-6],["Q",38,-4,36,-4],["L",0,-4],["Q",-2,-4,-2,-2],["L",-2,2],["Q",-2,4,0,4],["Z"]] },
        { "id": "a-w", "kind": "path", "config": { "class": "solid" }, "commands": [["M",0,-4],["L",-36,-4],["Q",-38,-4,-38,-6],["L",-38,-10],["Q",-38,-12,-40,-11],["L",-52,-1],["Q",-53,0,-52,1],["L",40,11],["Q",38,12,-38,10],["L",-38,6],["Q",-38,4,-36,4],["L",0,4],["Q",2,4,2,2],["L",2,-2],["Q",2,-4,0,-4],["Z"]] },
        { "id": "ring", "kind": "circle", "config": { "r": 15, "class": "hollow", "stroke-width": 5 } }
      ],
      "ports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "server",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "styleInterface": ["icon-color", "pulse-speed"],
      "defaultProps": {
        "icon-color": "$icon"
      },
      "components": [
        { "id": "outline", "kind": "circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "body", "kind": "rect", "config": { "x": -24, "y": -24, "width": 48, "height": 48, "rx": 4, "class": "hollow", "stroke-width": 7 } },
        { "id": "core", "kind": "rect", "config": { "x": -12, "y": -12, "width": 24, "height": 24, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "f-e1", "kind": "line", "config": { "x1": 24, "y1": -12, "x2": 37, "y2": -12, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-e2", "kind": "line", "config": { "x1": 24, "y1": 0, "x2": 37, "y2": 0, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-e3", "kind": "line", "config": { "x1": 24, "y1": 12, "x2": 37, "y2": 12, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-w1", "kind": "line", "config": { "x1": -37, "y1": -12, "x2": -24, "y2": -12, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-w2", "kind": "line", "config": { "x1": -37, "y1": 0, "x2": -24, "y2": 0, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-w3", "kind": "line", "config": { "x1": -37, "y1": 12, "x2": -24, "y2": 12, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-s1", "kind": "line", "config": { "x1": -12, "y1": 24, "x2": -12, "y2": 37, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-s2", "kind": "line", "config": { "x1": 0, "y1": 24, "x2": 0, "y2": 37, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-s3", "kind": "line", "config": { "x1": 12, "y1": 24, "x2": 12, "y2": 37, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-n1", "kind": "line", "config": { "x1": -12, "y1": -37, "x2": -12, "y2": -24, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-n2", "kind": "line", "config": { "x1": 0, "y1": -37, "x2": 0, "y2": -24, "class": "hollow", "stroke-width": 7 } },
        { "id": "f-n3", "kind": "line", "config": { "x1": 12, "y1": -37, "x2": 12, "y2": -24, "class": "hollow", "stroke-width": 7 } }
      ],
      "ports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "firewall",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "styleInterface": ["icon-color", "pulse-speed"],
      "defaultProps": {
        "icon-color": "$icon"
      },
      "components": [
        { "id": "outline", "kind": "circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "b11", "kind": "rect", "config": { "x": -45, "y": -35, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "b12", "kind": "rect", "config": { "x": -20, "y": -35, "width": 40, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "b13", "kind": "rect", "config": { "x": 25, "y": -35, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "b21", "kind": "rect", "config": { "x": -45, "y": -10, "width": 42, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "b22", "kind": "rect", "config": { "x": 3, "y": -10, "width": 42, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "b31", "kind": "rect", "config": { "x": -45, "y": 15, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "b32", "kind": "rect", "config": { "x": -20, "y": 15, "width": 40, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "b33", "kind": "rect", "config": { "x": 25, "y": 15, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } }
      ],
      "ports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "waypoint",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "styleInterface": ["icon-color"],
      "defaultProps": {
        "icon-color": "$icon"
      },
      "components": [
        { "id": "outline", "kind": "circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "dot", "kind": "circle", "config": { "r": 2, "class": "solid", "opacity": 0.2 } }
      ],
      "ports": { "center": { "x": 0, "y": 0 } }
    }
  ]
};

export default BlueprintsRegistry;
