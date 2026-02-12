/*
Constants.js
The Mathematical DNA of the PRISM Visual Interface Layer.
v2.0.0: Object-Pure Edition. Purged of all CSS strings.
*/

import Colours from './Colours.js';

/**
 * GenesisVars: Thematic Data Definitions (vars)
 * These are agnostic values promoted to the global substrate root.
 */
export const GenesisVars = {
    "background": Colours['ois-deep-bg'],
    "canvas": Colours['ois-deep-bg'],
    "grid": Colours['mGrey-800'],
    "gridline": Colours['mIndigo-100'],
    "anchor": Colours['mGrey-800'],
    "anchor-l1": Colours['mIndigo-400'],
    "anchor-l2": Colours['mGreen-400'],
    "anchor-l3": Colours['mOrange-400'],
    "icon": Colours['mLight-Green-300'],
    "link": Colours['mDeep-Orange-400'],
    "zone": Colours['mIndigo-100'],
    "zone-active": Colours['mLight-Green-300'],
    "zone-delete": Colours['mRed-300'],
    "group": Colours['mOrange-400'],
    "panel": Colours['mGrey-800'],
    "text": Colours['mWhite-text'],
    "error": Colours['mRed-300'],
    "warn": Colours['mYellow-300'],
    "info": Colours['mLight-Blue-300'],
    "success": Colours['mLight-Green-300']
};

/**
 * GenesisStyles: Baseline Visual Directives (props)
 * Defined as pure JSON objects. No CSS strings allowed.
 */
export const GenesisStyles = {
    "canvas-bg": {
        "background-color": "$background",
        "fill": "$background"
    },
    "text": {
        "pointer-events": "none"
    },
    "hollow": {
        "fill": "$background",
        "stroke": "$icon"
    },
    "solid": {
        "fill": "$icon",
        "stroke": "$icon"
    },
    "outline": {
        "fill": "$background",
        "fill-opacity": 1,
        "stroke": "$icon"
    },
    "handle-debug": {
        "fill": "$background",
        "stroke": "#d84315",
        "stroke-width": 2,
        "opacity": 1
    },
    "anchor-l1": {
        "fill": "$anchor-l1"
    },
    "zone": {
        "rx": 5
    },
    "group": {
        "rx": 5
    },
    "route": {
        "fill": "none",
        "stroke": "$link",
        "stroke-width": 10
    },
    "cell": {
        "fill": "none",
        "stroke": "$grid",
        "stroke-width": 1,
        "opacity": 0.4
    },
    "status-occupied": {
        "stroke": "$anchor-l1",
        "opacity": 0.8
    },
    "waypoint": {
        "fill": "none",
        "stroke": "$icon",
        "stroke-width": 2,
        "opacity": 1
    }
};

export const BaseAnimations = {}; // Placeholder for future Animation entities

export default { GenesisVars, GenesisStyles, BaseAnimations };
