/*
Animations.js
Programmable Kinetic DNA for PRISM.
Defines standard CSS Keyframes for L4 Realization.
Strictly SVG+CSS compliant for headless portability.
*/

const Animations = {
    // Entrance: Pure Opacity Fade (High Compatibility)
    'fade-in': `
        @keyframes fade-in {
            0%   { opacity: 0; }
            100% { opacity: 1; }
        }
    `,
    // Entrance: Fade and Scale Up
    'fade-pop': `
        @keyframes fade-pop {
            0%   { opacity: 0; transform: scale(0); }
            100% { opacity: 1; transform: scale(1); }
        }
    `,
    // Entrance: Slide from Top
    'slide-down': `
        @keyframes slide-down {
            0%   { opacity: 0; transform: translateY(-50px); }
            100% { opacity: 1; transform: translateY(0); }
        }
    `,
    // Entrance: Relational Stretch (for links)
    'link-draw': `
        @keyframes link-draw {
            0%   { stroke-dasharray: 0 1000; opacity: 0; }
            100% { stroke-dasharray: 1000 1000; opacity: 1; }
        }
    `,
    // State: Persistent Pulse
    'pulse-slow': `
        @keyframes pulse-slow {
            0%   { opacity: 1; }
            50%  { opacity: 0.4; }
            100% { opacity: 1; }
        }
    `
};

export default Animations;
