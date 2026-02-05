#!/bin/bash
LIDS=($1)
ZIDS=($2)
X_BASE=700

for i in {1..10}; do
    # Calculate offset using sine-like oscillation
    OFFSET=$(( (i % 2 == 0) ? 50 : -50 ))
    NEW_X=$((X_BASE + OFFSET))
    Z_X1=$((NEW_X - 400))
    Z_X2=$((NEW_X + 400))
    
    echo "[ STEP $i ] Shifting to X=$NEW_X"
    
    # Patch Layouts
    for id in "${LIDS[@]}"; do
        ./bin/prism.sh patch $id "{\"pos\":{\"x\":$NEW_X}}" > /dev/null
    done
    
    # Patch Zones
    for id in "${ZIDS[@]}"; do
        ./bin/prism.sh patch $id "{\"pos1\":{\"x\":$Z_X1}, \"pos2\":{\"x\":$Z_X2}}" > /dev/null
    done
    
    sleep 3
done
