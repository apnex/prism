#!/bin/bash

# Robust stop script for PRISM

# Define processes to target. These are based on observed process names from logs.
NODE_PROCESS="node server.js"
HTTP_SERVER_PROCESS="http-server" # Assuming http-server is also part of Prism's stack

echo "[ PRISM STOP ] Attempting to stop PRISM processes..."

# --- Graceful Shutdown ---
# Send SIGTERM signal to gracefully terminate processes matching the names.
# The '-f' flag matches against the full command line.
echo "[ PRISM STOP ] Sending SIGTERM to '$NODE_PROCESS' and '$HTTP_SERVER_PROCESS'..."
pkill -f "$NODE_PROCESS"
pkill -f "$HTTP_SERVER_PROCESS"

# Wait a few seconds to allow graceful shutdown.
echo "[ PRISM STOP ] Waiting 3 seconds for graceful termination..."
sleep 3

# --- Forceful Termination ---
# Check if the processes are still running.
if pgrep -f "$NODE_PROCESS" > /dev/null || pgrep -f "$HTTP_SERVER_PROCESS" > /dev/null; then
    echo "[ PRISM STOP ] Processes still active. Sending SIGKILL (forceful termination)..."
    # Send SIGKILL signal if graceful shutdown was unsuccessful.
    pkill -9 -f "$NODE_PROCESS"
    pkill -9 -f "$HTTP_SERVER_PROCESS"
    echo "[ PRISM STOP ] Forcefully terminated processes."
else
    echo "[ PRISM STOP ] All target processes stopped gracefully."
fi

# --- Optional Cleanup ---
# You might want to add commands here to clear logs or temporary files if needed.
# For example:
# echo "[ PRISM STOP ] Clearing logs..."
# rm -f lab/prism/server.log
# rm -f lab/prism/client.log
# echo "[ PRISM STOP ] Logs cleared."

echo "[ PRISM STOP ] Stop script execution finished."