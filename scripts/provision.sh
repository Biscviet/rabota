#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

operator=${SUDO_USER:-$(id -un)}
admin=()
if (( EUID != 0 )); then
  admin=(sudo)
fi

packages=()
command -v git >/dev/null || packages+=(git)
command -v curl >/dev/null || packages+=(curl)
command -v docker >/dev/null || packages+=(docker.io)
if ! docker compose version >/dev/null 2>&1; then
  packages+=(docker-compose-v2)
fi
if (( ${#packages[@]} )); then
  "${admin[@]}" apt-get update
  "${admin[@]}" apt-get install -y "${packages[@]}"
fi

"${admin[@]}" systemctl enable --now docker
if [[ "$operator" != root ]]; then
  "${admin[@]}" usermod -aG docker "$operator"
fi

if [[ ! -e .env ]]; then
  (umask 077; cp .env.example .env)
fi

"${admin[@]}" docker compose up -d --build
for (( attempt = 1; attempt <= 60; attempt++ )); do
  if health=$(curl --fail --silent --max-time 2 http://localhost:3000/api/health) &&
     [[ "$health" == '{"status":"ok"}' ]]; then
    printf '%s\n' "$health"
    exit 0
  fi
  sleep 2
done

printf 'ITBook не прошёл проверку готовности. Проверьте docker compose logs db server.\n' >&2
exit 1
