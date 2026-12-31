#!/bin/bash
# Starts the database, the backend and the pages, and opens the site. On a Mac, double-click this file.
# Ctrl+C or closing the window stops everything again. Bookings are kept.

cd "$(dirname "$0")" || exit 1

SITE=http://localhost:5173
BACKEND=http://localhost:8080
LOG=$(mktemp)
programs=""

stop_everything() {
  trap - EXIT INT TERM HUP
  if [ -n "$programs" ]; then
    echo
    echo "Stopping…"
    for program in $programs; do
      kill -- "-$program" 2>/dev/null
    done
    docker compose stop >/dev/null 2>&1
  fi
  rm -f "$LOG"
}
trap stop_everything EXIT
trap 'exit 0' INT TERM HUP

give_up() {
  echo
  echo "✗ $1"
  exit 1
}

# Leaves out Maven’s own messages and the long lists of code lines, because the reason is not in there.
show_log_and_give_up() {
  echo
  grep -vE '^\[(INFO|ERROR|WARNING)\]|^[[:space:]]+(at |\.\.\.)|^[[:space:]]*$' "$LOG" | tail -n 8 | cut -c 1-300
  cp "$LOG" start.log
  echo
  echo "Everything it said is in the file start.log."
  give_up "$1"
}

is_answering() {
  curl --silent --output /dev/null --max-time 2 "$1"
}

# start_in <folder> <command>: “set -m” gives the program its own group, so that it can be stopped with all it started.
start_in() {
  folder=$1
  shift
  set -m
  (cd "$folder" && exec "$@") >>"$LOG" 2>&1 </dev/null &
  set +m
  programs="$programs $!"
}

# wait_for <address> <process> <name>
wait_for() {
  until is_answering "$1"; do
    kill -0 "$2" 2>/dev/null || show_log_and_give_up "$3 stopped. The reason is in the lines above."
    sleep 1
  done
}

echo "Starting Detail Booking"
echo

java -version >/dev/null 2>&1 || give_up "Java is missing. Install version 21 from https://adoptium.net"
command -v npm >/dev/null || give_up "Node.js is missing. Install it from https://nodejs.org"
command -v docker >/dev/null || give_up "Docker is missing. Install Docker Desktop from https://www.docker.com"

for address in "$BACKEND" "$SITE"; do
  if is_answering "$address"; then
    give_up "Something is already running at $address. Stop it with Ctrl+C in its own window, then start this again."
  fi
done

# Adds the settings that are missing, and leaves the others as they are.
touch .env
[ -z "$(tail -c 1 .env)" ] || echo >>.env
while IFS= read -r line; do
  name=${line%%=*}
  case $line in
    [A-Z]*=*) grep -q "^$name=" .env || echo "$line" >>.env ;;
  esac
done <.env.example

if ! docker info >/dev/null 2>&1; then
  [ "$(uname)" = Darwin ] || give_up "Docker is not running. Start it, then start this again."
  echo "• Opening Docker…"
  open -a Docker || give_up "Docker Desktop could not be opened."
  tries=0
  until docker info >/dev/null 2>&1; do
    tries=$((tries + 1))
    [ "$tries" -lt 60 ] || give_up "Docker did not start. Open Docker Desktop, see what it says, then start this again."
    sleep 2
  done
fi

echo "• Database…"
docker compose up --detach --wait >"$LOG" 2>&1 || show_log_and_give_up "The database did not start."

installed=frontend/node_modules/.package-lock.json
if [ ! -f "$installed" ] || [ frontend/package-lock.json -nt "$installed" ]; then
  echo "• Installing what the pages need…"
  (cd frontend && npm ci) >"$LOG" 2>&1 || show_log_and_give_up "The packages could not be installed."
fi

echo "• Backend… (the first time takes a few minutes)"
start_in backend ./mvnw spring-boot:run
backend=$!
wait_for "$BACKEND" "$backend" "The backend"

echo "• Pages…"
start_in frontend npm run dev -- --strictPort
pages=$!
wait_for "$SITE" "$pages" "The program for the pages"

echo
echo "✓ Ready"
echo "  Customers:  $SITE"
echo "  Detailer:   $SITE/detailer"
echo
echo "Keep this window open. Press Ctrl+C to stop."
[ "$(uname)" = Darwin ] && open "$SITE"

while kill -0 "$backend" 2>/dev/null && kill -0 "$pages" 2>/dev/null; do
  sleep 1
done
show_log_and_give_up "Something stopped by itself. The reason is in the lines above."
