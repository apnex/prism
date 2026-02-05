/*
Theme.js
Shared visual standards for the L3 Realizer.
Enforces variable inheritance for kinetic pulses.
*/

import Colours from './Colours.js';
import Animations from '../shared/Animations.js';

const palette = {
    background: Colours['mGrey-900'],
    canvas: Colours['mGrey-900'],
    grid: Colours['mGrey-800'],
    gridline: Colours['mIndigo-100'],
    anchor: Colours['mGrey-800'],
    anchorL1: Colours['mIndigo-400'],
    anchorL2: Colours['mGreen-400'],
    anchorL3: Colours['mOrange-400'],
    icon: Colours['mLight-Green-300'],
    link: Colours['mDeep-Orange-400'],
    zone: Colours['mIndigo-100'],
    zoneActive: Colours['mLight-Green-300'],
    zoneDelete: Colours['mRed-300'],
    group: Colours['mOrange-400'],
    panel: Colours['mGrey-800'],
    text: Colours['mWhite-text'],
    error: Colours['mRed-300'],
    warn: Colours['mYellow-300'],
    info: Colours['mLight-Blue-300'],
    success: Colours['mLight-Green-300']
};

const Theme = {
    palette,
    css: `
        :root {
            --icon: ${palette.icon};
            --fill: ${palette.background};
            --outer: ${palette.icon};
            --background: ${palette.background};
            --link-color: ${palette.link};
            --kinetic-speed: 400ms;
        }

        .canvas-bg { background-color: var(--background); fill: var(--background); }

        /* Universal Kinetic Transitions */
        use, rect, circle, line {
            transition: all var(--kinetic-speed) ease-in-out, 
                        x var(--kinetic-speed) ease-in-out, 
                        y var(--kinetic-speed) ease-in-out,
                        cx var(--kinetic-speed) ease-in-out,
                        cy var(--kinetic-speed) ease-in-out,
                        x1 var(--kinetic-speed) ease-in-out,
                        y1 var(--kinetic-speed) ease-in-out,
                        x2 var(--kinetic-speed) ease-in-out,
                        y2 var(--kinetic-speed) ease-in-out;
        }

        text { pointer-events: none; }

        /* Core VIL Classes with Variable Binding */
        .hollow { 
            fill: var(--fill); 
            stroke: var(--icon-color, var(--icon, ${palette.icon})); 
        }
        .solid { 
            fill: var(--icon-color, var(--icon, ${palette.icon})); 
            stroke: var(--icon-color, var(--icon, ${palette.icon})); 
        }
        .outline { 
            fill: var(--fill); 
            fill-opacity: var(--outer-fill-opacity, 1); 
            stroke: var(--icon-color, var(--outer, #00bb66)); 
        }

        .icon { fill: none; }
        .link { 
            fill: none; 
            stroke: var(--link-color, ${palette.link}); 
            stroke-width: 10; 
        }

        .waypoint { fill: none; stroke: var(--icon-color, ${palette.icon}); stroke-dasharray: 2 2; }
        
        .zone { rx: 6px; stroke: ${palette.zone}; stroke-width: 3; fill: ${palette.zone}; fill-opacity: 0.3; }
        .zoneActive { rx: 6px; stroke: ${palette.zoneActive}; stroke-width: 3; fill: ${palette.zoneActive}; fill-opacity: 0.3; }
        .zoneDelete { rx: 6px; stroke: ${palette.zoneDelete}; stroke-width: 3; fill: ${palette.zoneDelete}; fill-opacity: 0.3; }
        
        .panel { rx: 8px; fill: ${palette.panel}; fill-opacity: 1; }
        .box { rx: 6px; fill: ${palette.panel}; stroke: ${palette.zone}; stroke-width: 4; fill-opacity: 1; }
        
        .anchor { fill: ${palette.anchor}; }
        .group { rx: 6px; stroke: ${palette.group}; stroke-width: 3; fill: none; }
        
        /* State Modifiers */
        .mon { --icon: ${palette.background}; --fill: ${palette.icon}; --outer: ${palette.icon}; }
        .mof { --icon: ${palette.icon}; --fill: ${palette.background}; --outer: ${palette.icon}; }
        .delete { --icon: ${palette.background}; --fill: ${palette.error}; --outer: ${palette.error}; }
        .clone { --icon: ${palette.background}; --fill: ${palette.info}; --outer: ${palette.info}; }
        
        .label {
            fill: #ffffff;
            stroke: #000000;
            stroke-width: 0.3px;
            font-size: 12px;
            text-anchor: middle;
            font-family: monospace;
        }
        .handle-debug { fill: ${palette.background}; stroke: #d84315; stroke-width: 2; opacity: 1; }
    `,
    animations: Object.values(Animations).join('\n'),
    defs: ``
};

export default Theme;
