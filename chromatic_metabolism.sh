#!/bin/bash
COLORS=("#f44336" "#4caf50" "#9c27b0" "#ff9800" "#00bcd4" "#e91e63" "#ffeb3b" "#2196f3")

for i in {1..10}; do
    COLOR=${COLORS[$((i % 8))]}
    echo "[ CYCLE $i ] Injecting Chromatic State: $COLOR"
    ./bin/prism.sh patch style-global "{\"palette\": {\"link\": \"$COLOR\"}}" > /dev/null
    sleep 2
done

# Return to intended Deep Orange baseline
./bin/prism.sh patch style-global '{"palette": {"link": "#ff7043"}}' > /dev/null
