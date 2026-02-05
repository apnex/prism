#!/bin/bash
API="http://localhost:4041"

echo "[ TOPOLOGY ] Initiating Provisioning Sequence..."

# 1. RESET
echo "[ RESET ] Wiping Model..."
curl -s -X DELETE "$API/api/v1/model" > /dev/null

# 2. WAN CORE
echo "[ WAN ] Provisioning Core..."
# Central Layout (Grid 2x2 centered at 1920/2, 1080/2 = 960, 540)
WAN_LAYOUT=$(curl -s -X POST -H "Content-Type: application/json" -d '{"type":"grid","pos":{"x":960,"y":540},"config":{"columns":2,"rows":2,"gap":120,"anchor":"center"}}' "$API/layouts" | jq -r '.id')

# WAN Routers
WR1=$(curl -s -X POST -H "Content-Type: application/json" -d '{"type":"router","pos":{"x":0,"y":0},"tags":{"label":"WAN-1"}}' "$API/nodes" | jq -r '.id')
WR2=$(curl -s -X POST -H "Content-Type: application/json" -d '{"type":"router","pos":{"x":0,"y":0},"tags":{"label":"WAN-2"}}' "$API/nodes" | jq -r '.id')
WR3=$(curl -s -X POST -H "Content-Type: application/json" -d '{"type":"router","pos":{"x":0,"y":0},"tags":{"label":"WAN-3"}}' "$API/nodes" | jq -r '.id')
WR4=$(curl -s -X POST -H "Content-Type: application/json" -d '{"type":"router","pos":{"x":0,"y":0},"tags":{"label":"WAN-4"}}' "$API/nodes" | jq -r '.id')

# Join to Layout
curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$WR1\"}" "$API/layouts/$WAN_LAYOUT/members" > /dev/null
curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$WR2\"}" "$API/layouts/$WAN_LAYOUT/members" > /dev/null
curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$WR3\"}" "$API/layouts/$WAN_LAYOUT/members" > /dev/null
curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$WR4\"}" "$API/layouts/$WAN_LAYOUT/members" > /dev/null

# WAN Mesh Links
curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$WR1\",\"dst\":\"$WR2\"}" "$API/links" > /dev/null
curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$WR3\",\"dst\":\"$WR4\"}" "$API/links" > /dev/null
curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$WR1\",\"dst\":\"$WR3\"}" "$API/links" > /dev/null
curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$WR2\",\"dst\":\"$WR4\"}" "$API/links" > /dev/null

# WAN Zone & Group
curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"zone\",\"layout\":\"$WAN_LAYOUT\",\"cells\":[0,1,2,3],\"tags\":{\"label\":\"WAN Backbone\"}}" "$API/zones" > /dev/null
curl -s -X POST -H "Content-Type: application/json" -d "{\"members\":[\"$WR1\",\"$WR2\",\"$WR3\",\"$WR4\"],\"config\":{\"padding\":25}}" "$API/groups" > /dev/null


# 3. DATACENTERS
# Function to provision a DC
provision_dc() {
    ID=$1
    X=$2
    Y=$3
    WAN_PEER=$4

    echo "[ DC-$ID ] Provisioning at ($X, $Y)..."

    # Main Vertical Stack (Router -> LB -> WebRow -> AppRow -> DB)
    DC_STACK=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"stack-v\",\"pos\":{\"x\":$X,\"y\":$Y},\"config\":{\"rows\":5,\"gap\":80,\"anchor\":\"center\"}}" "$API/layouts" | jq -r '.id')

    # Row 1: Edge Router
    EDGE=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"router\",\"pos\":{\"x\":0,\"y\":0}}" "$API/nodes" | jq -r '.id')
    
    # Row 2: Load Balancer
    LB=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"loadbalancer\",\"pos\":{\"x\":0,\"y\":0}}" "$API/nodes" | jq -r '.id')

    # Row 3: Web Tier (Horizontal Layout)
    WEB_ROW=$(curl -s -X POST -H "Content-Type: application/json" -d '{"type":"stack-h","pos":{"x":0,"y":0},"config":{"columns":2,"gap":80,"anchor":"center"}}' "$API/layouts" | jq -r '.id')
    WEB1=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"server\",\"pos\":{\"x\":0,\"y\":0}}" "$API/nodes" | jq -r '.id')
    WEB2=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"server\",\"pos\":{\"x\":0,\"y\":0}}" "$API/nodes" | jq -r '.id')
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$WEB1\"}" "$API/layouts/$WEB_ROW/members" > /dev/null
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$WEB2\"}" "$API/layouts/$WEB_ROW/members" > /dev/null

    # Row 4: App Tier (Horizontal Layout)
    APP_ROW=$(curl -s -X POST -H "Content-Type: application/json" -d '{"type":"stack-h","pos":{"x":0,"y":0},"config":{"columns":2,"gap":80,"anchor":"center"}}' "$API/layouts" | jq -r '.id')
    APP1=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"server\",\"pos\":{\"x\":0,\"y\":0}}" "$API/nodes" | jq -r '.id')
    APP2=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"server\",\"pos\":{\"x\":0,\"y\":0}}" "$API/nodes" | jq -r '.id')
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$APP1\"}" "$API/layouts/$APP_ROW/members" > /dev/null
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$APP2\"}" "$API/layouts/$APP_ROW/members" > /dev/null

    # Row 5: DB
    DB=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"host\",\"pos\":{\"x\":0,\"y\":0}}" "$API/nodes" | jq -r '.id')

    # Assembly: Join components to Main Stack
    # 0: Edge
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$EDGE\"}" "$API/layouts/$DC_STACK/members" > /dev/null
    # 1: LB
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$LB\"}" "$API/layouts/$DC_STACK/members" > /dev/null
    # 2: Web Row (Layout as Node)
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$WEB_ROW\"}" "$API/layouts/$DC_STACK/members" > /dev/null
    # 3: App Row (Layout as Node)
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$APP_ROW\"}" "$API/layouts/$DC_STACK/members" > /dev/null
    # 4: DB
    curl -s -X POST -H "Content-Type: application/json" -d "{\"nodeId\":\"$DB\"}" "$API/layouts/$DC_STACK/members" > /dev/null

    # Links
    # WAN -> Edge
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$WAN_PEER\",\"dst\":\"$EDGE\"}" "$API/links" > /dev/null
    # Edge -> LB
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$EDGE\",\"dst\":\"$LB\"}" "$API/links" > /dev/null
    # LB -> Web
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$LB\",\"dst\":\"$WEB1\"}" "$API/links" > /dev/null
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$LB\",\"dst\":\"$WEB2\"}" "$API/links" > /dev/null
    # Web -> App
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$WEB1\",\"dst\":\"$APP1\"}" "$API/links" > /dev/null
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$WEB2\",\"dst\":\"$APP2\"}" "$API/links" > /dev/null
    # App -> DB
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$APP1\",\"dst\":\"$DB\"}" "$API/links" > /dev/null
    curl -s -X POST -H "Content-Type: application/json" -d "{\"src\":\"$APP2\",\"dst\":\"$DB\"}" "$API/links" > /dev/null

    # Zone
    curl -s -X POST -H "Content-Type: application/json" -d "{\"type\":\"zone\",\"layout\":\"$DC_STACK\",\"cells\":[0,1,2,3,4],\"tags\":{\"label\":\"Datacenter $ID\"}}" "$API/zones" > /dev/null
    
    # Groups (Tier Specific)
    # Web Tier Group
    curl -s -X POST -H "Content-Type: application/json" -d "{\"members\":[\"$WEB1\",\"$WEB2\"],\"config\":{\"padding\":25}}" "$API/groups" > /dev/null
    # App Tier Group
    curl -s -X POST -H "Content-Type: application/json" -d "{\"members\":[\"$APP1\",\"$APP2\"],\"config\":{\"padding\":25}}" "$API/groups" > /dev/null
}

# Provision 4 DCs positioned around the WAN
# WAN is at 960, 540.
# DC1 (Top Left): 500, 300
# DC2 (Top Right): 1420, 300
# DC3 (Bottom Left): 500, 780
# DC4 (Bottom Right): 1420, 780

provision_dc 1 500 300 "$WR1"
provision_dc 2 1420 300 "$WR2"
provision_dc 3 500 780 "$WR3"
provision_dc 4 1420 780 "$WR4"

echo "[ TOPOLOGY ] Provisioning Complete."
echo "[ SYSTEM ] Triggering Metabolic Unfurl..."
curl -s -X POST "$API/api/v1/system/refresh" > /dev/null
echo "[ SYSTEM ] Done."
