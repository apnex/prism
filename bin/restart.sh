#!/bin/bash

# PRISM Root
PRISM_ROOT="/home/apnex/taceng/lab/prism"

echo "[ PRISM ] [ RESTART ] Killing existing servers..."
pkill -f "node server.js"
pkill -f "http-server"
sleep 2

echo "[ PRISM ] [ RESTART ] Starting PRISM Engine..."
cd $PRISM_ROOT
nohup node server.js > server.log 2>&1 &

echo "[ PRISM ] [ RESTART ] Starting PRISM Visual Client..."
cd $PRISM_ROOT
nohup bash bin/draw-server.sh > client.log 2>&1 &

sleep 3
echo "[ PRISM ] [ RESTART ] System Audit:"
ps aux | grep -E "node server.js|http-server" | grep -v grep
echo "[ PRISM ] [ RESTART ] API Health Check:"
curl -s http://localhost:4041/api/v1/model/health | jq .
