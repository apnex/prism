#!/bin/bash
L_GOV=$1; L_L1=$2; L_L2=$3; L_L3=$4
Z_GOV=$5; Z_L1=$6; Z_L2=$7; Z_L3=$8

for i in {1..10}; do
    # 1. Horizontal Wave (Surgical X Patch)
    X_OFF=$(( (i % 2 == 0) ? 40 : -40 ))
    ./bin/prism.sh patch $L_GOV "{\"pos\":{\"x\":$((700 + X_OFF))}}" > /dev/null
    ./bin/prism.sh patch $L_L1  "{\"pos\":{\"x\":$((700 - X_OFF))}}" > /dev/null
    ./bin/prism.sh patch $L_L2  "{\"pos\":{\"x\":$((700 + X_OFF))}}" > /dev/null
    ./bin/prism.sh patch $L_L3  "{\"pos\":{\"x\":$((700 - X_OFF))}}" > /dev/null
    
    # Update Zones to follow (Surgical X1/X2 Patch)
    ./bin/prism.sh patch $Z_GOV "{\"pos1\":{\"x\":$((300 + X_OFF))}, \"pos2\":{\"x\":$((1100 + X_OFF))}}" > /dev/null
    ./bin/prism.sh patch $Z_L1  "{\"pos1\":{\"x\":$((300 - X_OFF))}, \"pos2\":{\"x\":$((1100 - X_OFF))}}" > /dev/null
    ./bin/prism.sh patch $Z_L2  "{\"pos1\":{\"x\":$((300 + X_OFF))}, \"pos2\":{\"x\":$((1100 + X_OFF))}}" > /dev/null
    ./bin/prism.sh patch $Z_L3  "{\"pos1\":{\"x\":$((300 - X_OFF))}, \"pos2\":{\"x\":$((1100 - X_OFF))}}" > /dev/null

    # 2. Config Pulse (Deep Nesting Patch)
    GAP=$(( 100 + (i * 10) ))
    ./bin/prism.sh patch $L_L1 "{\"config\":{\"gap\":$GAP}}" > /dev/null
    
    # 3. Label Evolution (Metadata Patch)
    ./bin/prism.sh patch $Z_GOV "{\"tags\":{\"label\":\"Pulse Sequence: Cycle $i\"}}" > /dev/null
    
    sleep 3
done

# Return to Baseline
./bin/prism.sh patch $L_GOV "{\"pos\":{\"x\":700}}" > /dev/null
./bin/prism.sh patch $L_L1  "{\"pos\":{\"x\":700}, \"config\":{\"gap\":120}}" > /dev/null
./bin/prism.sh patch $L_L2  "{\"pos\":{\"x\":700}}" > /dev/null
./bin/prism.sh patch $L_L3  "{\"pos\":{\"x\":700}}" > /dev/null
./bin/prism.sh patch $Z_GOV "{\"pos1\":{\"x\":350}, \"pos2\":{\"x\":1050}, \"tags\":{\"label\":\"Sovereign Control Plane\"}}" > /dev/null
./bin/prism.sh patch $Z_L1  "{\"pos1\":{\"x\":350}, \"pos2\":{\"x\":1050}}" > /dev/null
./bin/prism.sh patch $Z_L2  "{\"pos1\":{\"x\":350}, \"pos2\":{\"x\":1050}}" > /dev/null
./bin/prism.sh patch $Z_L3  "{\"pos1\":{\"x\":350}, \"pos2\":{\"x\":1050}}" > /dev/null
