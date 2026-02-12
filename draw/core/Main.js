/*
Main.js
The entry point for the PRISM Visual Client.
Responsibility: Orchestrate the initialization of the Network, Engineer, and Director.
*/

import networkFactory from '../sync/network/NetworkManager.js';
import engineerFactory from './Engineer.js';
import directorFactory from './Director.js';

console.log('◈ PRISM CLIENT BOOTSTRAP ◈');

// 1. Initialize Network Layer
const network = networkFactory('ws://localhost:8081');

// 2. Initialize Engineering Layer (L3 -> L4 Realizer)
const engineer = engineerFactory(network);

// 3. Initialize Direction Layer (Reactive Orchestrator)
const director = directorFactory(engineer, network);

// 4. Wire the Dataplane
network.subscribe(msg => director.handleRemote(msg));

// 5. Ignite the Stack
director.bootstrap();

window.director = director; // For console debugging
