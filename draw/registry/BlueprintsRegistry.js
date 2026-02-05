/**
 * BlueprintsRegistry.js
 * Master Sync Edition (v4.3).
 * Bit-Perfect Synchronisation with Director's Certified Reference.
 */

const BlueprintsRegistry = {
  "blueprints": [
    {
      "id": "host",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "components": [
        { "id": "outline", "type": "atomic:circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { 
          "id": "chassis", "type": "atomic:path", "config": { "class": "hollow", "stroke-width": 7 },
          "commands": [ ["M", -35, -38], ["L", 34, -38], ["Q", 38, -38, 38, -35], ["L", 38, 14], ["Q", 38, 17, 34, 17], ["L", 10, 17], ["Q", 7, 17, 7, 20], ["L", 7, 24], ["Q", 7, 27, 10, 27], ["L", 34, 27], ["Q", 38, 27, 38, 30], ["L", 38, 34], ["Q", 38, 38, 34, 38], ["L", -35, 38], ["Q", -38, 38, -38, 34], ["L", -38, 30], ["Q", -38, 27, -35, 27], ["L", -11, 27], ["Q", -8, 27, -8, 24], ["L", -8, 20], ["Q", -8, 17, -11, 17], ["L", -35, 17], ["Q", -38, 17, -38, 14], ["L", -38, -35], ["Q", -38, -38, -35, -38], ["Z"] ]
        }
      ],
      "exports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "router",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "components": [
        { "id": "outline", "type": "atomic:circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "ellipse-1", "type": "atomic:ellipse", "config": { "rx": 35, "ry": 10, "class": "hollow", "transform": "rotate(45 0 0)", "stroke-width": 5 } },
        { "id": "ellipse-2", "type": "atomic:ellipse", "config": { "rx": 35, "ry": 10, "class": "hollow", "transform": "rotate(-45 0 0)", "stroke-width": 5 } },
        { 
          "id": "arrow-n", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [ ["M", -4, 0], ["L", -4, -36], ["Q", -4, -38, -6, -38], ["L", -10, -38], ["Q", -12, -38, -11, -40], ["L", -1, -52], ["Q", 0, -53, 1, -52], ["L", 11, -40], ["Q", 12, -38, 10, -38], ["L", 6, -38], ["Q", 4, -38, 4, -36], ["L", 4, 0], ["Q", 4, 2, 2, 2], ["L", -2, 2], ["Q", -4, 2, -4, 0], ["Z"] ]
        },
        { 
          "id": "arrow-s", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [ ["M", 4, 0], ["L", 4, 36], ["Q", 4, 38, 6, 38], ["L", 10, 38], ["Q", 12, 38, 11, 40], ["L", 1, 52], ["Q", 0, 53, -1, 52], ["L", -11, 40], ["Q", -12, 38, -10, 38], ["L", -6, 38], ["Q", -4, 38, -4, 36], ["L", -4, 0], ["Q", -4, -2, -2, -2], ["L", 2, -2], ["Q", 4, -2, 4, 0], ["Z"] ]
        },
        { 
          "id": "arrow-e", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [ ["M", 0, 4], ["L", 36, 4], ["Q", 38, 4, 38, 6], ["L", 38, 10], ["Q", 38, 12, 40, 11], ["L", 52, 1], ["Q", 53, 0, 52, -1], ["L", 40, -11], ["Q", 38, -12, 38, -10], ["L", 38, -6], ["Q", 38, -4, 36, -4], ["L", 0, -4], ["Q", -2, -4, -2, -2], ["L", -2, 2], ["Q", -2, 4, 0, 4], ["Z"] ]
        },
        { 
          "id": "arrow-w", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [ ["M", 0, -4], ["L", -36, -4], ["Q", -38, -4, -38, -6], ["L", -38, -10], ["Q", -38, -12, -40, -11], ["L", -52, -1], ["Q", -53, 0, -52, 1], ["L", -40, 11], ["Q", -38, 12, -38, 10], ["L", -38, 6], ["Q", -38, 4, -36, 4], ["L", 0, 4], ["Q", 2, 4, 2, 2], ["L", 2, -2], ["Q", 2, -4, 0, -4], ["Z"] ]
        },
        { "id": "ring", "type": "atomic:circle", "config": { "r": 15, "class": "hollow", "stroke-width": 5 } }
      ],
      "exports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "server",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "components": [
        { "id": "outline", "type": "atomic:circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "chassis", "type": "atomic:rect", "config": { "x": -24, "y": -24, "width": 48, "height": 48, "rx": 4, "class": "hollow", "stroke-width": 7 } },
        { "id": "core", "type": "atomic:rect", "config": { "x": -12, "y": -12, "width": 24, "height": 24, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "line-e1", "type": "atomic:line", "config": { "x1": 24, "y1": -12, "x2": 37, "y2": -12, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-e2", "type": "atomic:line", "config": { "x1": 24, "y1": 0, "x2": 37, "y2": 0, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-e3", "type": "atomic:line", "config": { "x1": 24, "y1": 12, "x2": 37, "y2": 12, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-w1", "type": "atomic:line", "config": { "x1": -37, "y1": -12, "x2": -24, "y2": -12, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-w2", "type": "atomic:line", "config": { "x1": -37, "y1": 0, "x2": -24, "y2": 0, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-w3", "type": "atomic:line", "config": { "x1": -37, "y1": 12, "x2": -24, "y2": 12, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-s1", "type": "atomic:line", "config": { "x1": -12, "y1": 24, "x2": -12, "y2": 37, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-s2", "type": "atomic:line", "config": { "x1": 0, "y1": 24, "x2": 0, "y2": 37, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-s3", "type": "atomic:line", "config": { "x1": 12, "y1": 24, "x2": 12, "y2": 37, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-n1", "type": "atomic:line", "config": { "x1": -12, "y1": -37, "x2": -12, "y2": -24, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-n2", "type": "atomic:line", "config": { "x1": 0, "y1": -37, "x2": 0, "y2": -24, "class": "hollow", "stroke-width": 7 } },
        { "id": "line-n3", "type": "atomic:line", "config": { "x1": 12, "y1": -37, "x2": 12, "y2": -24, "class": "hollow", "stroke-width": 7 } }
      ],
      "exports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "loadbalancer",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "components": [
        { "id": "outline", "type": "atomic:circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "bus", "type": "atomic:line", "config": { "x1": -40, "y1": 0, "x2": 0, "y2": 0, "class": "hollow", "stroke-width": 10 } },
        { "id": "anchor", "type": "atomic:circle", "config": { "r": 10, "cx": -40, "cy": 0, "class": "solid", "stroke-width": 0.2 } },
        { 
          "id": "arrow-ne", "type": "atomic:path", "config": { "class": "solid", "transform": "rotate(-45 0 0)" },
          "commands": [ ["M", 0, -4], ["L", 36, -4], ["Q", 38, -4, 38, -6], ["L", 38, -10], ["Q", 38, -12, 40, -11], ["L", 52, -1], ["Q", 53, 0, 52, 1], ["L", 40, 11], ["Q", 38, 12, 38, 10], ["L", 38, 6], ["Q", 38, 4, 36, 4], ["L", 0, 4], ["Q", -2, 4, -2, 2], ["L", -2, -2], ["Q", -2, -4, 0, -4], ["Z"] ]
        },
        { 
          "id": "arrow-e", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [ ["M", 0, -4], ["L", 36, -4], ["Q", 38, -4, 38, -6], ["L", 38, -10], ["Q", 38, -12, 40, -11], ["L", 52, -1], ["Q", 53, 0, 52, 1], ["L", 40, 11], ["Q", 38, 12, 38, 10], ["L", 38, 6], ["Q", 38, 4, 36, 4], ["L", 0, 4], ["Q", -2, 4, -2, 2], ["L", -2, -2], ["Q", -2, -4, 0, -4], ["Z"] ]
        },
        { 
          "id": "arrow-se", "type": "atomic:path", "config": { "class": "solid", "transform": "rotate(45 0 0)" },
          "commands": [ ["M", 0, -4], ["L", 36, -4], ["Q", 38, -4, 38, -6], ["L", 38, -10], ["Q", 38, -12, 40, -11], ["L", 52, -1], ["Q", 53, 0, 52, 1], ["L", 40, 11], ["Q", 38, 12, 38, 10], ["L", 38, 6], ["Q", 38, 4, 36, 4], ["L", 0, 4], ["Q", -2, 4, -2, 2], ["L", -2, -2], ["Q", -2, -4, 0, -4], ["Z"] ]
        },
        { "id": "ring", "type": "atomic:circle", "config": { "r": 15, "class": "hollow", "stroke-width": 5 } }
      ],
      "exports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "vxlan",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "components": [
        { "id": "outline", "type": "atomic:circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { 
          "id": "arrow-r1", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [["M",-10,-20],["L",26,-20],["Q",28,-20,28,-18],["L",28,-14],["Q",28,-12,30,-13],["L",42,-23],["Q",43,-24,42,-25],["L",30,-35],["Q",28,-36,28,-34],["L",28,-30],["Q",28,-28,26,-28],["L",-10,-28],["Q",-12,-28,-12,-26],["L",-12,-22],["Q",-12,-20,-10,-20],["Z"]]
        },
        { 
          "id": "arrow-r2", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [["M",-10,12],["L",26,12],["Q",28,12,28,14],["L",28,18],["Q",28,20,30,19],["L",42,9],["Q",43,8,42,7],["L",30,-3],["Q",28,-4,28,-2],["L",28,2],["Q",28,4,26,4],["L",-10,4],["Q",-12,4,-12,6],["L",-12,10],["Q",-12,12,-10,12],["Z"]]
        },
        { 
          "id": "arrow-l1", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [["M",10,-4],["L",-26,-4],["Q",-28,-4,-28,-2],["L",-28,2],["Q",-28,4,-30,3],["L",-42,-7],["Q",-43,-8,-42,-9],["L",-30,-19],["Q",-28,-20,-28,-18],["L",-28,-14],["Q",-28,-12,-26,-12],["L",10,-12],["Q",12,-12,12,-10],["L",12,-6],["Q",12,-4,10,-4],["Z"]]
        },
        { 
          "id": "arrow-l2", "type": "atomic:path", "config": { "class": "solid" },
          "commands": [["M",10,28],["L",-26,28],["Q",-28,28,-28,30],["L",-28,34],["Q",-28,36,-30,35],["L",-42,25],["Q",-43,24,-42,23],["L",-30,13],["Q",-28,12,-28,14],["L",-28,18],["Q",-28,20,-26,20],["L",10,20],["Q",12,20,12,22],["L",12,26],["Q",12,28,10,28],["Z"]]
        }
      ],
      "exports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "firewall",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "components": [
        { "id": "outline", "type": "atomic:circle", "config": { "r": 21, "class": "hollow", "stroke-width": 2 } },
        { "id": "brick-1-1", "type": "atomic:rect", "config": { "x": -45, "y": -35, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "brick-1-2", "type": "atomic:rect", "config": { "x": -20, "y": -35, "width": 40, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "brick-1-3", "type": "atomic:rect", "config": { "x": 25, "y": -35, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "brick-2-1", "type": "atomic:rect", "config": { "x": -45, "y": -10, "width": 42, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "brick-2-2", "type": "atomic:rect", "config": { "x": 3, "y": -10, "width": 42, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "brick-3-1", "type": "atomic:rect", "config": { "x": -45, "y": 15, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "brick-3-2", "type": "atomic:rect", "config": { "x": -20, "y": 15, "width": 40, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } },
        { "id": "brick-3-3", "type": "atomic:rect", "config": { "x": 25, "y": 15, "width": 20, "height": 20, "rx": 4, "class": "solid", "stroke-width": 0.2 } }
      ],
      "exports": { "center": { "x": 0, "y": 0 }, "port-n": { "x": 0, "y": -21 }, "port-s": { "x": 0, "y": 21 }, "port-e": { "x": 21, "y": 0 }, "port-w": { "x": -21, "y": 0 } }
    },
    {
      "id": "waypoint",
      "scale": 0.3,
      "boundary": { "type": "circle", "r": 21 },
      "components": [
        { "id": "outline", "type": "atomic:circle", "config": { "r": 21, "class": "waypoint", "stroke-width": 2 } },
        { "id": "center-dot", "type": "atomic:circle", "config": { "r": 2, "class": "solid", "opacity": 0.2 } }
      ],
      "exports": { "center": { "x": 0, "y": 0 } }
    }
  ]
};

export default BlueprintsRegistry;
