#!/bin/bash
# PRISM CLI: Sovereign Distributed Orchestrator (v8.7.1)
# Implements the Deep Address Protocol and Merkle Island Convergence.
# v8.7.1: Hardened Deletion Reporting & Logic Unification.

APIHOST="http://localhost:4041"
CONTEXT_FILE="$(dirname "$0")/.prism_context"
TPL_DIR="$(dirname "$0")/tpl"

# --- COLORS ---
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# --- CORE LOGIC ---

function get_context() {
    if [[ -f "$CONTEXT_FILE" ]]; then
        cat "$CONTEXT_FILE"
    else
        echo "local"
    fi
}

function set_context() {
    echo "$1" > "$CONTEXT_FILE"
    echo -e "${GREEN}[ CONTEXT ]${NC} Target set to: ${CYAN}$1${NC}"
}

function resolve_host() {
    local ID=$1
    if [[ "$ID" == "local" || "$ID" == "server" || "$ID" == "broadcast" ]]; then
        echo "$ID"
        return
    fi
    
    local HOSTS=$(curl -s "${APIHOST}/api/v1/hosts")
    local MATCH=$(echo "$HOSTS" | jq -r ".[] | select(.id | tostring | match(\"^$ID\")) | .id" | head -n 1)
    
    if [[ -n "$MATCH" && "$MATCH" != "null" ]]; then
        echo "$MATCH"
    else
        echo "$ID" # Fallback to literal
    fi
}

function print_report() {
    local JSON=$1
    local REPORT=$(echo "$JSON" | jq -r ".report // empty")
    
    if [[ -n "$REPORT" && "$REPORT" != "null" ]]; then
        echo -e "DONE"
        echo "$REPORT" | jq -r '.[] | "\(.kind)/\(.name) \(.action)"' | while read -r LINE; do
            K_N=$(echo "$LINE" | cut -d' ' -f1)
            ACT=$(echo "$LINE" | cut -d' ' -f2)
            COLOR=$NC
            case $ACT in
                created) COLOR=$GREEN ;;
                configured|merged) COLOR=$YELLOW ;;
                deleted|purged) COLOR=$RED ;;
                unchanged) COLOR=$NC ;;
            esac
            echo -e "  ${K_N} ${COLOR}${ACT}${NC}"
        done
    else
        local ACTION=$(echo "$JSON" | jq -r ".action // \"DONE\"")
        local ID=$(echo "$JSON" | jq -r ".id // empty")
        echo -e "DONE (${ACTION}${ID:+: ${GREEN}${ID}${NC}})"
    fi
}

function buildTable() {
    local INPUT="${1}"
    if [[ -z "$INPUT" || "$INPUT" == "[]" || "$INPUT" == "null" ]]; then return; fi
    
    read -r -d '' JQTABLE <<-CONFIG
        if type == "array" and (.[0]?) then
            [(
                [.[0] | to_entries[] | .key | ascii_upcase]
            ),(
                .[] | [to_entries[] | .value]
            )]
        elif type == "object" then
            [[ "KEY", "VALUE" ], (. | to_entries[] | [ .key, .value ])]
        else . end
CONFIG

    local HEADER="1"
    echo "$INPUT" | jq -r "$JQTABLE | .[] | @tsv" 2>/dev/null | column -t -s $'\t' | while read -r LINE; do
        if [[ -n $HEADER ]]; then
            echo -e "${CYAN}${LINE}${NC}"
            HEADER=""
        else
            echo "$LINE"
        fi
    done
}

function usage() {
    echo -e "${CYAN}Usage:${NC} prism <command> [args] [--host <id>] [--json] [--name <name>] [--plan]"
    echo ""
    echo "Discovery & Context:"
    echo "  hosts           List all distributed nodes"
    echo "  context [id]    View or set the default target host"
    echo ""
    echo "The Query Engine:"
    echo "  get <addr> [id]          Interrogate entities (e.g. nodes, l3/cells)"
    echo "  status                   Summary of active context"
    echo ""
    echo "Engineering Mutations (local only):"
    echo "  apply <input>            Idempotent upsert (File, URL, or JSON string)"
    echo "  create <spec>            Inject a new entity (use --name for custom ID)"
    echo "  patch <id> <json>        Update an entity (requires 'kind' in JSON)"
    echo "  delete <input> [id]      Remove entities (File, URL, ID or Name)"
    echo ""
    echo "Orchestration:"
    echo "  load <path>     Destructive L1 load (local only)"
    echo "  clear           Wipe local model"
    echo "  ops <action>    Targeted command (reload, refresh, lock)"
    echo ""
    echo "Verification:"
    echo "  audit symmetry [hostA] <hostB>  Merkle Island drift detection"
    echo "  health                          Sovereign heartbeat check"
    exit 1
}

function get_usage() {
    local REP=$1
    echo -e "${YELLOW}[ USAGE ]${NC} Representation ${CYAN}${REP}${NC}"
    case $REP in
        l0) echo "  Environment: hosts, metrics, capabilities" ;;
        l1) echo "  Intent:      nodes, links, routes, layouts, zones, groups, styles" ;;
        l2) echo "  Symbolic:    nodes, routes, templates, graph, hash" ;;
        l3) echo "  Spatial:     nodes, links, routes, zones, groups, cells, layouts, hash" ;;
        l4) echo "  Physical:    nodes, links, routes, export, hash" ;;
        projection) echo "  Unified:     Entity projection across all layers" ;;
        *)  echo "  Unknown representation. Use l0, l1, l2, l3, l4 or projection." ;;
    esac
    echo ""
    echo "  Example: prism get $REP/nodes"
}


function get_usage() {
    local REP=$1
    echo -e "${YELLOW}[ USAGE ]${NC} Representation ${CYAN}${REP}${NC}"
    case $REP in
        l0) echo "  Environment: hosts, metrics, capabilities" ;;
        l1) echo "  Intent:      nodes, links, routes, layouts, zones, groups, styles" ;;
        l2) echo "  Symbolic:    nodes, routes, templates, graph, hash" ;;
        l3) echo "  Spatial:     nodes, links, routes, zones, groups, cells, layouts, hash" ;;
        l4) echo "  Physical:    nodes, links, routes, export, hash" ;;
        projection) echo "  Unified:     Entity projection across all layers" ;;
        *)  echo "  Unknown representation. Use l0, l1, l2, l3, l4 or projection." ;;
    esac
    echo ""
    echo "  Example: prism get $REP/nodes"
}

# --- ARGUMENT PARSING ---
RAW_ARGS=()
TARGET_HOST=$(get_context)
OUTPUT_JSON=""
ENTITY_NAME=""
DO_PLAN=""
RECURSIVE_DELETE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --host) TARGET_HOST="$2"; shift 2 ;;
        --json) OUTPUT_JSON="1"; shift ;;
        --name) ENTITY_NAME="$2"; shift 2 ;;
        --plan) DO_PLAN="1"; shift ;;
        --recursive|-r) RECURSIVE_DELETE="true"; shift ;;
        *) RAW_ARGS+=("$1"); shift ;;
    esac
done

CMD=${RAW_ARGS[0]}
if [[ -z "$CMD" ]]; then usage; fi

# --- COMMAND EXECUTION ---

case $CMD in
    hosts)
        DATA=$(curl -s "${APIHOST}/api/v1/hosts")
        if [[ -n "$OUTPUT_JSON" ]]; then echo "$DATA" | jq .; else
            DATA=$(echo "$DATA" | jq -f "${TPL_DIR}/hosts.jq")
            buildTable "$DATA"
        fi
        ;;

    context)
        NEW_ID=${RAW_ARGS[1]}
        if [[ -z "$NEW_ID" ]]; then
            CUR=$(get_context)
            echo -e "${GREEN}[ CONTEXT ]${NC} Current target: ${CYAN}$CUR${NC}"
        else
            set_context "$NEW_ID"
        fi
        ;;

    get)
        ADDR=${RAW_ARGS[1]}
        EID=${RAW_ARGS[2]}
        HOST=$(resolve_host "$TARGET_HOST")

        if [[ -z "$ADDR" ]]; then usage; fi

        if [[ "$ADDR" == *"/"* ]]; then
            REP=$(echo "$ADDR" | cut -d'/' -f1)
            ENT=$(echo "$ADDR" | cut -d'/' -f2)
        elif [[ "$ADDR" =~ ^l[0-4]$ || "$ADDR" == "projection" ]]; then
            REP="$ADDR"
            ENT="${RAW_ARGS[2]}"
            EID="${RAW_ARGS[3]}"
        else
            REP="l1"
            ENT="$ADDR"
        fi

        if [[ -z "$ENT" && -z "$OUTPUT_JSON" ]]; then
            get_usage "$REP"
            exit 0
        fi
        
        PATH_EXT="model/${REP}"
        if [[ -n "$ENT" ]]; then PATH_EXT="${PATH_EXT}/${ENT}"; fi
        if [[ -n "$EID" ]]; then PATH_EXT="${PATH_EXT}/${EID}"; fi
        
        URL="${APIHOST}/api/v1/hosts/${HOST}/${PATH_EXT}"
        DATA=$(curl -s "$URL")
        
        # Check for API Errors
        ERROR=$(echo "$DATA" | jq -r ".error // empty")
        if [[ -n "$ERROR" && "$ERROR" != "null" ]]; then
            echo -e "${RED}[ ERROR ]${NC} $ERROR"
            exit 1
        fi
        
        if [[ -n "$OUTPUT_JSON" ]]; then echo "$DATA" | jq .; else
            TPL_FILE="${TPL_DIR}/${ENT}.jq"
            if [[ ! -f "$TPL_FILE" && ! "$ENT" == *s ]]; then
                TPL_FILE="${TPL_DIR}/${ENT}s.jq"
            fi

            if [[ -f "$TPL_FILE" ]]; then
                TABLE_DATA=$(echo "$DATA" | jq -f "$TPL_FILE")
                buildTable "$TABLE_DATA"
            else
                buildTable "$DATA"
            fi
        fi
        ;;

    status)
        HOST=$(resolve_host "$TARGET_HOST")
        echo -e "${CYAN}--- PRISM STATUS: $HOST ---${NC}"
        L0=$(curl -s "${APIHOST}/api/v1/hosts/${HOST}/model/l0")
        L1=$(curl -s "${APIHOST}/api/v1/hosts/${HOST}/model/l1")
        
        if [[ $(echo "$L0" | jq -r 'type') == "object" && $(echo "$L0" | jq -r '.error != null') == "true" ]]; then
            echo -e "${RED}[ ERROR ]${NC} Host offline or representation missing."
            exit 1
        fi

        echo -e "Type:    $(echo "$L0" | jq -r .type)"
        echo -e "Status:  $(echo "$L0" | jq -r .status)"
        echo -e "Uptime:  $(echo "$L0" | jq -r .metrics.uptime)s"
        echo "---"
        STATUS_TABLE=$(echo "$L1" | jq -f "${TPL_DIR}/status.jq")
        buildTable "$STATUS_TABLE"
        echo "---"
        ;;

    apply)
        INPUT=${RAW_ARGS[1]}
        if [[ -z "$INPUT" ]]; then echo "Usage: prism apply <file|url|json>"; exit 1; fi
        
        DATA=""
        if [[ -f "$INPUT" ]]; then DATA=$(cat "$INPUT"); 
        elif [[ "$INPUT" =~ ^http ]]; then DATA=$(curl -s "$INPUT");
        else DATA="$INPUT"; fi

        if ! echo "$DATA" | jq . >/dev/null 2>&1; then
            echo -e "${RED}[ERROR]${NC} Invalid JSON input."; exit 1; fi

        IS_ARRAY=$(echo "$DATA" | jq -r 'if type=="array" then "true" else "false" end')
        if [[ "$IS_ARRAY" == "false" ]]; then
            if [[ -n "$ENTITY_NAME" ]]; then
                DATA=$(echo "$DATA" | jq --arg name "$ENTITY_NAME" '. + {name: $name}')
            fi
        fi

        PLAN_ARG=""
        if [[ -n "$DO_PLAN" ]]; then PLAN_ARG="?plan=true"; fi

        printf "[SYSTEM] Applying declarative intent... "
        RESPONSE=$(curl -s -X PUT -H "Content-Type: application/json" -d "$DATA" "${APIHOST}/api/v1/hosts/local/model/l1${PLAN_ARG}")
        
        if [[ -n "$DO_PLAN" ]]; then
            echo -e "${YELLOW}PLAN GENERATED${NC}"; echo "$RESPONSE" | jq .; exit 0; fi

        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then
            print_report "$RESPONSE"
        else echo -e "${RED}FAILED${NC}"; echo "$RESPONSE" | jq .; fi
        ;;

    create)
        SPEC=${RAW_ARGS[1]}
        if [[ -z "$SPEC" ]]; then echo "Usage: prism create '<json_spec>'"; exit 1; fi
        if [[ -n "$ENTITY_NAME" ]]; then SPEC=$(echo "$SPEC" | jq --arg name "$ENTITY_NAME" '. + {name: $name}'); fi
        KIND=$(echo "$SPEC" | jq -r '.kind // empty')
        NAME=$(echo "$SPEC" | jq -r '.name // empty')
        if [[ -z "$KIND" || "$KIND" == "null" ]]; then echo -e "${RED}[ERROR]${NC} 'kind' is mandatory."; exit 1; fi
        if [[ -z "$NAME" || "$NAME" == "null" ]]; then echo -e "${RED}[ERROR]${NC} 'name' is mandatory."; exit 1; fi
        COLL="${KIND}s"
        printf "[SYSTEM] Creating ${KIND} ${NAME}... "
        RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d "$SPEC" "${APIHOST}/api/v1/hosts/local/model/l1/${COLL}")
        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then
            echo -e "DONE (ID: ${GREEN}$(echo "$RESPONSE" | jq -r .id)${NC})"
        else echo -e "${RED}FAILED${NC}"; echo "$RESPONSE" | jq .; fi
        ;;

    patch)
        ID=${RAW_ARGS[1]}
        JSON=${RAW_ARGS[2]}
        if [[ -z "$ID" || -z "$JSON" ]]; then echo "Usage: prism patch <id> '<json>'"; exit 1; fi
        KIND=$(echo "$JSON" | jq -r '.kind // empty')
        if [[ -z "$KIND" || "$KIND" == "null" ]]; then echo -e "${RED}[ERROR]${NC} 'kind' is mandatory."; exit 1; fi
        COLL="${KIND}s"
        printf "[SYSTEM] Patching ${KIND} ${ID}... "
        RESPONSE=$(curl -s -X PATCH -H "Content-Type: application/json" -d "$JSON" "${APIHOST}/api/v1/hosts/local/model/l1/${COLL}/${ID}")
        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then echo "DONE"
        else echo -e "${RED}FAILED${NC}"; echo "$RESPONSE" | jq .; fi
        ;;

    delete)
        INPUT=${RAW_ARGS[1]}
        if [[ -z "$INPUT" ]]; then echo "Usage: prism delete <identifier|manifest>"; exit 1; fi
        
        DATA=""
        if [[ -f "$INPUT" ]]; then DATA=$(cat "$INPUT"); 
        elif [[ "$INPUT" =~ ^http ]]; then DATA=$(curl -s "$INPUT");
        else
            # Surgical Delete (Identifier or Name)
            ID=$INPUT
            KIND=$(curl -s "${APIHOST}/api/v1/hosts/local/model/l1" | jq -r "to_entries[] | select(.value[] | .id == \"$ID\" or .name == \"$ID\") | .key" | head -n 1)
            
            if [[ -z "$KIND" ]]; then echo -e "${RED}[ERROR]${NC} Entity not found."; exit 1; fi
            
            PARAMS=""
            if [[ "$RECURSIVE_DELETE" == "true" ]]; then PARAMS="?recursive=true"; fi
            
            printf "[SYSTEM] Deleting ${KIND} ${ID}... "
            RESPONSE=$(curl -s -X DELETE "${APIHOST}/api/v1/hosts/local/model/l1/${KIND}s/${ID}${PARAMS}")
            if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then 
                print_report "$RESPONSE"
            else echo -e "${RED}FAILED${NC}"; echo "$RESPONSE" | jq .; fi
            exit 0
        fi

        # Manifest-Driven Deletion
        PLAN_ARG=""
        if [[ -n "$DO_PLAN" ]]; then PLAN_ARG="?plan=true"; fi
        if [[ "$RECURSIVE_DELETE" == "true" ]]; then 
            PLAN_ARG="${PLAN_ARG}${PLAN_ARG:+&}recursive=true"; fi

        printf "[SYSTEM] Deleting declarative intent... "
        RESPONSE=$(curl -s -X DELETE -H "Content-Type: application/json" -d "$DATA" "${APIHOST}/api/v1/hosts/local/model/l1${PLAN_ARG}")
        
        if [[ -n "$DO_PLAN" ]]; then
            echo -e "${YELLOW}PLAN GENERATED${NC}"; echo "$RESPONSE" | jq .; exit 0; fi

        if [[ $(echo "$RESPONSE" | jq -r ".status") == "ok" ]]; then
            print_report "$RESPONSE"
        else echo -e "${RED}FAILED${NC}"; echo "$RESPONSE" | jq .; fi
        ;;

    load)
        FILE=${RAW_ARGS[1]}
        if [[ ! -f "$FILE" ]]; then echo -e "${RED}[ERROR]${NC} File not found"; exit 1; fi
        printf "[SYSTEM] Loading manifest to local... "
        curl -s -X POST -H "Content-Type: application/json" -d @"$FILE" "${APIHOST}/api/v1/hosts/local/model/l1"
        echo "DONE"
        ;;

    clear)
        printf "[SYSTEM] Wiping local model... "
        curl -s -X DELETE "${APIHOST}/api/v1/hosts/local/model/l1"
        echo "DONE"
        ;;

    ops)
        ACTION=${RAW_ARGS[1]}
        HOST=$(resolve_host "$TARGET_HOST")
        printf "[OPS] Requesting $ACTION on $HOST... "
        curl -s -X POST "${APIHOST}/api/v1/hosts/${HOST}/ops/${ACTION}"
        echo "DONE"
        ;;

    audit)
        SUB=${RAW_ARGS[1]}
        if [[ "$SUB" == "symmetry" ]]; then
            HOST_A=$(get_context)
            HOST_B=${RAW_ARGS[2]}
            if [[ -n "${RAW_ARGS[3]}" ]]; then HOST_A=${RAW_ARGS[2]}; HOST_B=${RAW_ARGS[3]}; fi
            if [[ -z "$HOST_B" ]]; then echo "Usage: prism audit symmetry [hostA] <hostB>"; exit 1; fi
            
            HOST_A_ID=$(resolve_host "$HOST_A")
            HOST_B_ID=$(resolve_host "$HOST_B")
            echo -e "${CYAN}--- SYMMETRY AUDIT: $HOST_A_ID vs $HOST_B_ID ---${NC}"
            echo -e "LAYER | HOST_A   | HOST_B   | STATUS"
            echo -e "------|----------|----------|--------"
            for L in l1 l2 l3 l4; do
                RA=$(curl -s "${APIHOST}/api/v1/hosts/${HOST_A_ID}/model/${L}/hash")
                RB=$(curl -s "${APIHOST}/api/v1/hosts/${HOST_B_ID}/model/${L}/hash")
                ERR_A=$(echo "$RA" | jq -r 'if type=="object" then .error // empty else empty end')
                ERR_B=$(echo "$RB" | jq -r 'if type=="object" then .error // empty else empty end')
                if [[ -n "$ERR_A" || -n "$ERR_B" ]]; then printf "%-5s | %-8s | %-8s | ${RED}ERR${NC}\n" "$L" "..." "..."; continue; fi
                HA=$(echo "$RA" | jq -r 'if type=="object" then .hash // empty else empty end')
                HB=$(echo "$RB" | jq -r 'if type=="object" then .hash // empty else empty end')
                if [[ -z "$HA" || -z "$HB" ]]; then printf "%-5s | %-8s | %-8s | ${YELLOW}VOID${NC}\n" "$L" "$HA" "$HB"
                elif [[ "$HA" == "$HB" ]]; then printf "%-5s | %-8s | %-8s | ${GREEN}OK${NC}\n" "$L" "$HA" "$HB"
                else printf "%-5s | %-8s | %-8s | ${RED}DRIFT${NC}\n" "$L" "$HA" "$HB"
                    IA=$(echo "$RA" | jq -r '.islands.collections // empty')
                    IB=$(echo "$RB" | jq -r '.islands.collections // empty')
                    if [[ -n "$IA" && "$IA" != "null" ]]; then
                        for KEY in $(echo "$IA" | jq -r 'keys[]'); do
                            VA=$(echo "$IA" | jq -r ".$KEY"); VB=$(echo "$IB" | jq -r ".$KEY // empty")
                            if [[ "$VA" != "$VB" ]]; then echo -e "   ↳ Island ${YELLOW}${KEY}${NC}: ${RED}DRIFT${NC} ($VA vs $VB)"; fi
                        done
                    fi
                fi
            done
        else echo "Usage: prism audit symmetry [hostA] <hostB>"; fi
        ;;

    health)
        echo "--- SEMANTIC HEALTH ---"
        curl -s "${APIHOST}/api/v1/model/health" | jq --tab .
        ;;

    *)
        usage
        ;;
esac
