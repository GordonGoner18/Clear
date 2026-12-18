#!/bin/zsh
set -eo pipefail
umask 077
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/opt/homebrew/opt/postgresql@17/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null && [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  source "$HOME/.nvm/nvm.sh"
fi
for tool in node npm caddy ssh initdb pg_ctl caffeinate; do
  command -v "$tool" >/dev/null || { echo "Не найден $tool"; exit 1; }
done
for port in 8787 3091; do
  if lsof -nP -iTCP:$port -sTCP:LISTEN >/dev/null; then
    echo "Порт $port уже занят. Проверьте, запущен ли показ."
    exit 1
  fi
done
[[ -f backend/.env ]] || { echo 'Не найден backend/.env'; exit 1; }
support="$HOME/Library/Application Support/Prozrachno"
mkdir -p "$support"
chmod 700 "$support"
work=$(mktemp -d /tmp/prozrachno.XXXXXXXX)
echo "Журнал запуска находится в $work"
cleanup() {
  trap - EXIT INT TERM HUP
  for child in "$tunnel" "$web" "$api" "$awake"; do
    if [[ -n "$child" ]]; then kill "$child" 2>/dev/null || true; fi
  done
  if [[ -e "$work/db/postmaster.pid" ]]; then
    pg_ctl -D "$work/db" -m fast -w stop >/dev/null || return 1
  fi
  if [[ "$(cat "$support/pid" 2>/dev/null)" = "$$" ]]; then
    rm -f "$support/pid" "$support/access.txt"
  fi
  if [[ "$work" == /tmp/prozrachno.???????? ]]; then rm -rf -- "$work"; fi
  echo 'Показ остановлен.'
}
trap cleanup EXIT
trap 'exit 0' INT TERM HUP
echo $$ > "$support/pid"
caffeinate -i -w $$ &
awake=$!

echo 'Собираю приложение…'
(cd App && VITE_API_URL='' npm run build -- --outDir "$work/site" --emptyOutDir)
node deploy/compress.mjs "$work/site"
(cd backend && ./node_modules/.bin/tsc -p tsconfig.build.json --incremental false --outDir "$work/api")
ln -s "$PWD/backend/node_modules" "$work/api/node_modules"
printf '{"type":"module"}\n' > "$work/api/package.json"

echo 'Запускаю отдельную базу показа…'
initdb --no-locale -E UTF8 --auth-local=trust --auth-host=reject -U demo_owner -D "$work/db" > "$work/init.log"
pg_ctl -D "$work/db" -l "$work/pg.log" -o "-h '' -p 55432 -k $work" -w start
(
  cd backend
  export PORT=3091 API_HOST=127.0.0.1 COOKIE_SECURE=true
  export DB_HOST="$work" DB_PORT=55432 DB_USER=demo_owner DB_NAME=postgres DB_PASSWORD=''
  exec node --env-file=.env "$work/api/main.js"
) > "$work/api.log" 2>&1 &
api=$!
for n in {1..60}; do
  if curl -fsS --max-time 2 http://127.0.0.1:3091/ >/dev/null 2>&1; then break; fi
  kill -0 "$api" 2>/dev/null || { tail -15 "$work/api.log"; exit 1; }
  sleep .5
done
curl -fsS --max-time 2 http://127.0.0.1:3091/ >/dev/null || { tail -15 "$work/api.log"; exit 1; }
node deploy/seed-demo.mjs "$work"

password=$(node -e "console.log(require('node:crypto').randomBytes(12).toString('base64url'))")
hash=$(printf '%s\n' "$password" | caddy hash-password)
DEMO_HASH="$hash" DEMO_DIST="$work/site" caddy run --config deploy/Caddyfile.demo --adapter caddyfile > "$work/caddy.log" 2>&1 &
web=$!
sleep 1
kill -0 "$web" 2>/dev/null || { tail -10 "$work/caddy.log"; exit 1; }
for endpoint in / /users/gethistory /account/history; do
  [[ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8787$endpoint")" == 401 ]] || { echo 'Проверка пароля не прошла'; exit 1; }
done
printf 'user = "demo:%s"\n' "$password" | curl -K - -fsS http://127.0.0.1:8787/ >/dev/null

echo 'Открываю временный туннель…'
ssh -T -F /dev/null -o "UserKnownHostsFile=$PWD/deploy/localhost.run.known_hosts" \
  -o StrictHostKeyChecking=yes -o HostKeyAlgorithms=ssh-ed25519 -o IdentityAgent=none \
  -o PreferredAuthentications=none -o BatchMode=yes -o ConnectTimeout=15 -o ExitOnForwardFailure=yes \
  -o ServerAliveInterval=30 -o ServerAliveCountMax=3 \
  -R 80:127.0.0.1:8787 nokey@localhost.run > "$work/tunnel.log" 2>&1 &
tunnel=$!
get_url() {
  grep 'tunneled with tls termination' "$work/tunnel.log" | grep -Eo 'https://[a-zA-Z0-9-]+\.(app\.)?(lhr\.life|localhost\.run|localhostrun\.com)' | tail -1 || true
}
for n in {1..40}; do
  url=$(get_url)
  if [[ -n "$url" ]]; then break; fi
  kill -0 "$tunnel" 2>/dev/null || { head -18 "$work/tunnel.log"; exit 1; }
  sleep 1
done
[[ -n "$url" ]] || { head -25 "$work/tunnel.log"; exit 1; }
write_access() {
{
  echo "$url"
  echo 'Доступ к сайту'
  echo 'Логин: demo'
  echo "Пароль: $password"
  echo ''
  echo 'Отдельный тестовый аккаунт внутри сайта'
  echo 'Почта: demo@example.org'
  echo "Пароль: $(cat "$work/account")"
} > "$support/access.txt"
echo "Сайт запущен: $url"
}
write_access
echo "Данные для входа: $support/access.txt"
echo 'Остановить показ можно через stop-demo.command или Ctrl+C.'
while kill -0 "$api" "$web" "$tunnel" 2>/dev/null; do
  sleep 5
  latest=$(get_url)
  if [[ -n "$latest" && "$url" != "$latest" ]]; then
    url=$latest
    write_access
  fi
done
echo 'Один из процессов остановлен. Запустите показ заново.'
exit 1
