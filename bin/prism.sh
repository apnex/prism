#!/bin/bash
# PRISM CLI: The Sovereign Interface for Engineering Control
# Supports Multi-Layer API interaction and System Sovereignty management.

APIHOST="http://localhost:4041"
CMD=$1
SHIFT_CMD=$2

function usage() {
    echo "Usage: prism <command> [args]"
    echo ""
    echo "Core Commands:"
    echo "  status          Show current system status (Counts & Lock state)"
    echo "  lock [on|off]   Toggle human interactivity sovereignty"
    echo "  audit           Execute geometric intelligence check"
    echo "  health          Check semantic integrity (orphans, loops)"
    echo "  compile         Trigger headless L3 SVG generation"
    echo "  clear           Wipe the entire L1 model state"
    echo "  refresh         Force a system-wide frame flush to all observers"
    echo ""
    echo "Engineering Commands:"
    echo "  create node <type> <x> <y>  Inject a new node"
    echo "  create link <src> <dst>     Establish a relational link"
    echo "  create layout <type> <x> <y> [cols] [gap] Create a spatial controller"
    echo "  patch <id> '<json>'         Update entity using a raw JSON payload"
    echo "  join <layout-id> <node-id>  Assign a node to a layout"
    echo "  delete <id>                 Remove an entity by ID"
    echo ""
    echo "Inspection Commands:"
    echo "  view [l1|l2]    Print raw model state for the specified layer"
    echo "  theme           Fetch the unified visual registry"
    exit 1
}

if [[ -z "$CMD" ]]; then usage; fi

case $CMD in
    status)
        echo "--- PRISM SYSTEM STATUS ---"
        L1=$(curl -s "${APIHOST}/api/v1/model/l1")
        NODES=$(echo "$L1" | jq -r '.node | length')
        LINKS=$(echo "$L1" | jq -r '.link | length')
        ZONES=$(echo "$L1" | jq -r '.zone | length')
        LAYOUTS=$(echo "$L1" | jq -r '.layout | length')
        echo "Nodes: $NODES"
        echo "Links: $LINKS"
        echo "Zones: $ZONES"
        echo "Layouts: $LAYOUTS"
        echo "---"
        ;;

    lock)
        VAL="false"
        if [[ "$SHIFT_CMD" == "on" ]]; then VAL="true"; fi
        RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"value\":$VAL}" "${APIHOST}/api/v1/system/lock")
        LOCKED=$(echo "$RESPONSE" | jq -r ".locked")
        echo "[SYSTEM] Interactivity Sovereignty: $( [[ "$LOCKED" == "true" ]] && echo "LOCKED" || echo "OPEN" )"
        ;;

    audit)
        SUB=$2
        if [[ "$SUB" == "client" ]]; then
            echo "[SYSTEM] Requesting Visual Audit from all clients..."
            curl -s -X POST "${APIHOST}/api/v1/system/audit" > /dev/null
        else
            echo "--- GEOMETRIC AUDIT ---"
            curl -s "${APIHOST}/api/v1/model/l2" | jq --tab .
        fi
        ;;

    health)
        echo "--- SEMANTIC HEALTH ---"
        curl -s "${APIHOST}/api/v1/model/health" | jq --tab .
        ;;

    compile)
        printf "[INFO] Triggering Headless L3 Compilation... "
        # We use GET for /api/v1/model/l3 as defined in server.js
        RESPONSE=$(curl -s -o output.svg "${APIHOST}/api/v1/model/l3")
        if [[ $? -eq 0 ]]; then
            echo "DONE"
            echo "[INFO] SVG realized at output.svg"
        else
            echo "FAILED"
        fi
        ;;

    clear)
        printf "[SYSTEM] Requesting full model wipe... "
        RESPONSE=$(curl -s -X DELETE "${APIHOST}/api/v1/model")
        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then
            echo "DONE"
        else
            echo "FAILED"
        fi
        ;;

    refresh)
        printf "[SYSTEM] Requesting Global Frame Flush... "
        RESPONSE=$(curl -s -X POST "${APIHOST}/api/v1/system/refresh")
        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then
            echo "DONE"
        else
            echo "FAILED"
        fi
        ;;

    reload)
        printf "[SYSTEM] Requesting Global Client Reload... "
        RESPONSE=$(curl -s -X POST "${APIHOST}/api/v1/system/reload")
        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then
            echo "DONE"
        else
            echo "FAILED"
        fi
        ;;

    create)
        SUB=$2
        if [[ "$SUB" == "node" ]]; then
            TYPE=$3; X=$4; Y=$5
            curl -s -X POST -H "Content-Type: application/json" \
                -d "{\"type\":\"$TYPE\",\"pos\":{\"x\":$X, \"y\":$Y}}" \
                "${APIHOST}/nodes" | jq -r '.id' | tr -d '\r'
        elif [[ "$SUB" == "link" ]]; then
            SRC=$3; DST=$4
            curl -s -X POST -H "Content-Type: application/json" \
                -d "{\"src\":\"$SRC\",\"dst\":\"$DST\"}" \
                "${APIHOST}/links" | jq -r '.id' | tr -d '\r'
        elif [[ "$SUB" == "layout" ]]; then
            TYPE=$3; X=$4; Y=$5; COLS=${6:-3}; ROWS=${7:-$COLS}; GAP=${8:-60}
            curl -s -X POST -H "Content-Type: application/json" \
                -d "{\"type\":\"$TYPE\",\"pos\":{\"x\":$X, \"y\":$Y}, \"config\":{\"columns\":$COLS, \"rows\":$ROWS, \"gap\":$GAP}}" \
                "${APIHOST}/layouts" | jq -r '.id' | tr -d '\r'
        elif [[ "$SUB" == "zone" ]]; then
            LABEL=$3; X1=$4; Y1=$5; X2=$6; Y2=$7
            curl -s -X POST -H "Content-Type: application/json" \
                -d "{\"type\":\"zone\",\"pos1\":{\"x\":$X1, \"y\":$Y1}, \"pos2\":{\"x\":$X2, \"y\":$Y2}, \"tags\":{\"label\":\"$LABEL\"}}" \
                "${APIHOST}/zones" | jq -r '"[CREATED] Zone: " + .id'
        else
            echo "Usage: prism create [node|link|layout|zone] ..."
        fi
        ;;

    patch)
        ID=$2; JSON=$3
        if [[ -z "$ID" || -z "$JSON" ]]; then
            echo "Usage: prism patch <id> '<json>'"
            exit 1
        fi
        
        # Extract Metabolic Class from ID prefix
        CLASS=$(echo "$ID" | cut -d'-' -f1)
        ENDPOINT="${CLASS}s"
        
        printf "[SYSTEM] Patching ${CLASS} ${ID}... "
        RESPONSE=$(curl -s -X PATCH -H "Content-Type: application/json" -d "$JSON" "${APIHOST}/${ENDPOINT}/${ID}")
        
        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then
            echo "DONE"
        else
            echo "FAILED"
            echo "$RESPONSE" | jq .
        fi
        ;;

    join)
        LID=$2; NID=$3
        if [[ -z "$LID" || -z "$NID" ]]; then echo "Usage: prism join <layout-id> <node-id>"; exit 1; fi
        curl -s -X POST -H "Content-Type: application/json" \
            -d "{\"nodeId\":\"$NID\"}" \
            "${APIHOST}/layouts/$LID/members" | jq -r '"[JOINED] Node " + "'$NID'" + " to Layout " + .id'
        ;;

    delete)
        ID=$2
        if [[ -z "$ID" ]]; then echo "Usage: prism delete <id>"; exit 1; fi
        # Attempt to delete from all factories (Server handles ID resolution)
        # For simplicity, we try nodes, links, and zones
        curl -s -X DELETE "${APIHOST}/nodes/$ID" > /dev/null
        curl -s -X DELETE "${APIHOST}/links/$ID" > /dev/null
        curl -s -X DELETE "${APIHOST}/zones/$ID" > /dev/null
        echo "[DELETED] Entity: $ID"
        ;;

    view)
        ARG=$2
        if [[ "$ARG" == "l1" || "$ARG" == "l2" ]]; then
            curl -s "${APIHOST}/api/v1/model/${ARG}" | jq --tab .
        else
            echo "[ERROR] Specify layer: l1 or l2"
        fi
        ;;

    theme)
        echo "--- VISUAL REGISTRY ---"
        curl -s "${APIHOST}/api/v1/system/theme" | jq --tab .
        ;;

    *)
        usage
        ;;
esac
