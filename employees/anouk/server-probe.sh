#!/usr/bin/env bash
# Throwaway (#158): pastes the README's server blocks into a fresh container and looks at what comes of it.
set -uo pipefail
IMAGE=$1
NAME=recipes.example.com
FAILED=0
ok() { echo "PASS $*"; }
no() { echo "FAIL $*"; FAILED=1; }
x() { sudo lxc exec c1 -- "$@"; }
up() { curl -sS -m 10 --cacert ca.crt "$@"; }

mkdir blocks
awk '/^## Put it on a server/{on=1} /^## Bring in a spreadsheet/{on=0} on && /^```/{f=!f; if(f){n++}; next} on && f {print > sprintf("blocks/%02d", n)}' README.md
ls blocks; [ "$(ls blocks | wc -l)" = 13 ] || { no "expected 13 blocks"; exit 1; }

sudo snap install lxd >/dev/null 2>&1 || true
sudo lxd init --auto
sudo iptables -P FORWARD ACCEPT
sudo iptables -I DOCKER-USER -j ACCEPT 2>/dev/null || true
sudo lxc launch "$IMAGE" c1
for i in $(seq 60); do x systemctl is-system-running 2>/dev/null | grep -qE 'running|degraded' && break; sleep 2; done
for i in $(seq 60); do x getent hosts deb.nodesource.com >/dev/null && break; sleep 2; done
x sh -c 'command -v sudo >/dev/null || (apt-get update -qq && apt-get install -qqy sudo >/dev/null)'
x useradd -m -s /bin/bash me
x sh -c 'echo "me ALL=(ALL) NOPASSWD:ALL" > /etc/sudoers.d/me'
echo "--- before:"; x sh -c '. /etc/os-release; echo $PRETTY_NAME; command -v curl node caddy || true'

# Pastes one block, as the README has it.
paste() {
  echo "::group::block $1"
  sudo lxc file push "blocks/$1" c1/tmp/block --mode 644
  x sudo -iu me bash -e /tmp/block
  local code=$?
  echo "::endgroup::"
  [ $code = 0 ] && ok "block $1 ${2:-}" || no "block $1 ${2:-} exit $code"
}

paste 01 "node"
paste 02 "caddy"
echo "node $(x node --version), caddy $(x caddy version)"
# An older release first, so the update block has something to do.
sed -i 's#releases/latest/download#releases/download/v0.2.0#' blocks/03
paste 03 "get sallimmang (0.2.0)"
paste 04 "password"
paste 05 "unit"
# Skipping the DOMAIN line first: it has to say so and write nothing.
x cp /etc/caddy/Caddyfile /tmp/Caddyfile.was
sudo lxc file push blocks/07 c1/tmp/block --mode 644
x sudo -iu me bash -e /tmp/block 2>err; grep -q 'type the DOMAIN= line first' err && x cmp /etc/caddy/Caddyfile /tmp/Caddyfile.was && ok "no DOMAIN: said so, nothing written" || { no "no DOMAIN"; cat err; }
cat blocks/07 >> blocks/06
paste 06 "DOMAIN and caddyfile"
x caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 && ok "Caddyfile is valid" || no "Caddyfile invalid"
# No real domain here, so no real certificate: the one change.
x sed -i '/reverse_proxy/i\    tls internal' /etc/caddy/Caddyfile
x systemctl reload caddy && ok "reload with tls internal" || no reload
sleep 5
x cat /var/lib/caddy/.local/share/caddy/pki/authorities/local/root.crt > ca.crt
addr() { x ip -4 -o addr show eth0 | awk '{print $4}' | cut -d/ -f1; }
sudo sed -i "/$NAME/d" /etc/hosts; echo "$(addr) $NAME" | sudo tee -a /etc/hosts >/dev/null
paste 08 "journalctl"

echo "--- from another computer"
up -o /dev/null -w '%{http_code} %{redirect_url}\n' http://$NAME/admin
up -o /dev/null -w '%{http_code}\n' https://$NAME/admin/login | grep -q 200 && ok "login page over https" || no "no login page"
PW=$(x sed 's/^SALLIMMANG_PASSWORD=//' /etc/sallimmang.env)
form() { up -b jar -c jar -H "origin: https://$NAME" -H 'sec-fetch-site: same-origin' "$@"; }
form -D head -o /dev/null --data-urlencode "password=$PW" https://$NAME/admin/login
grep -i '^set-cookie:.*Secure' head >/dev/null && ok "logged in, cookie is Secure" || { no "login"; cat head; }
form -o /dev/null -w 'type %{http_code}\n' -d type_label=Recipe -d new_label_0=Title -d new_kind_0=text https://$NAME/admin/types
TOKEN=$(form -d name=probe -d access=read -d types=recipe https://$NAME/admin/tokens | grep -oE 'slm_[A-Za-z0-9_-]{43}' | head -1)
there() { up -H "authorization: Bearer $TOKEN" https://$NAME/api/types | grep -q '"recipe"'; }
wait_there() { for i in $(seq ${1:-30}); do there 2>/dev/null && return 0; sleep 1; done; return 1; }
there && ok "a type and a token, read from outside" || no "seed"
x sh -c 'stat -c "%a %U %n" /etc/sallimmang.env /var/lib/sallimmang /var/lib/sallimmang/* /var/backups/sallimmang /var/backups/sallimmang/* /opt/sallimmang'
x sh -c 'ls /var/backups/sallimmang | grep -qE "^sallimmang-[0-9-]{15}\.sqlite$"' && ok "a nightly copy at first start" || no "no copy"

echo "--- logged out"
x loginctl terminate-user me 2>/dev/null; sleep 2; there && ok "up with nobody logged in" || no "gone after logout"
echo "--- crash"
x sh -c 'kill -9 $(systemctl show -p MainPID --value sallimmang)'
sleep 1; wait_there && ok "back after kill -9, restarts: $(x systemctl show -p NRestarts --value sallimmang)" || no "stayed down"
echo "--- caddy crash"
x systemctl show -p Restart caddy
x sh -c 'kill -9 $(systemctl show -p MainPID --value caddy)'
sleep 2; wait_there 20 && ok "caddy back after kill -9" || { no "caddy stayed down after kill -9"; x systemctl start caddy; }
echo "--- reboot (of the container)"
sudo lxc restart c1
for i in $(seq 60); do x systemctl is-system-running 2>/dev/null | grep -qE 'running|degraded' && break; sleep 2; done
for i in $(seq 30); do [ -n "$(addr)" ] && break; sleep 1; done
sudo sed -i "/$NAME/d" /etc/hosts; echo "$(addr) $NAME" | sudo tee -a /etc/hosts >/dev/null
wait_there && ok "up after reboot" || no "down after reboot"

echo "--- change the password"
x sh -c 'command -v nano' >/dev/null && ok "nano is there" || no "no nano"
# nano wants a terminal, so the edit it stands for is made with sed.
x sed -i 's/^SALLIMMANG_PASSWORD=.*/SALLIMMANG_PASSWORD=new-words-1234-here/' /etc/sallimmang.env
x sh -c 'echo SALLIMMANG_COPY_HOUR=4 >> /etc/sallimmang.env'
paste 10 "restart"
wait_there && ok "up with the new password, token still works" || no "down after the change"
code() { up -o /dev/null -w '%{http_code}' -H "origin: https://$NAME" -H 'sec-fetch-site: same-origin' --data-urlencode "password=$1" https://$NAME/admin/login; }
[ "$(code "$PW")" = 401 ] && ok "old password refused" || no "old password"
sleep 3
[ "$(code new-words-1234-here)" = 303 ] && ok "new password logs in" || no "new password"
PW=new-words-1234-here

echo "--- update 0.2.0 to latest"
x journalctl -u sallimmang -o cat | grep -m1 '^sallimmang 0'
paste 13 "update"
wait_there && ok "up after update, data there" || no "update lost it"
x journalctl -u sallimmang -o cat | grep '^sallimmang' | tail -4
x sh -c 'ls -l /var/backups/sallimmang'

echo "--- put a copy back"
form -o /dev/null --data-urlencode "password=$PW" https://$NAME/admin/login
form -o /dev/null -d type_label=Afterwards -d new_label_0=Title -d new_kind_0=text https://$NAME/admin/types
up -H "authorization: Bearer $TOKEN" https://$NAME/api/types >/dev/null
COPY=$(x sh -c 'ls /var/backups/sallimmang | grep -m1 copy-')
sed -i "s/sallimmang-2026-12-24-0300.sqlite/$COPY/g" blocks/11
paste 11 "fetch a copy"
x mv "/home/me/$COPY" /home/me/back.sqlite
paste 12 "put it back"
wait_there && ok "up with the copy" || no "down after putting back"
form -o /dev/null --data-urlencode "password=$PW" https://$NAME/admin/login
form https://$NAME/admin | grep -q Afterwards && no "still has what came after the copy" || ok "it is the copy"
form https://$NAME/admin | grep -q Recipe && ok "with what was in it" || no "copy lost the type"
exit $FAILED
