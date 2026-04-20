#!/bin/zsh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
RUN_DIR="$ROOT_DIR/.run"

mkdir -p "$RUN_DIR"

start_service() {
  local name="$1"
  local workdir="$2"
  local command="$3"
  local pid_file="$RUN_DIR/$name.pid"
  local log_file="$RUN_DIR/$name.log"

  if [[ -f "$pid_file" ]]; then
    local existing_pid
    existing_pid="$(cat "$pid_file")"
    if kill -0 "$existing_pid" 2>/dev/null; then
      echo "$name is already running with PID $existing_pid"
      return
    fi
    rm -f "$pid_file"
  fi

  (
    cd "$workdir"
    nohup zsh -lc "$command" >"$log_file" 2>&1 &
    echo $! >"$pid_file"
  )

  echo "Started $name"
}

echo "Starting MySQL..."
cd "$ROOT_DIR"
npm run db:up

echo "Starting backend..."
start_service "server" "$ROOT_DIR/server" "npm run dev"

echo "Starting frontend..."
start_service "client" "$ROOT_DIR/client" "npm run dev"

echo ""
echo "All services started."
echo "Server log: $RUN_DIR/server.log"
echo "Client log: $RUN_DIR/client.log"
