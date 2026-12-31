#!/usr/bin/env sh
# Installs the timer that checks the production branch every two minutes.
# To stop it: systemctl disable --now snipalert-deploy.timer
set -eu

root="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"

cat > /etc/systemd/system/snipalert-deploy.service <<UNIT
[Unit]
Description=Put the newest SnipAlert version online
After=network-online.target docker.service
Wants=network-online.target

[Service]
Type=oneshot
Environment=HOME=$HOME
ExecStart=/bin/sh $root/scripts/auto-deploy.sh
UNIT

cat > /etc/systemd/system/snipalert-deploy.timer <<UNIT
[Unit]
Description=Check for a new SnipAlert version

[Timer]
OnBootSec=2min
OnUnitInactiveSec=2min

[Install]
WantedBy=timers.target
UNIT

systemctl daemon-reload
echo "Première mise en ligne, compte quelques minutes..."
if systemctl start snipalert-deploy.service; then
    systemctl enable --now snipalert-deploy.timer
    echo "OK : mises à jour automatiques activées"
else
    journalctl -u snipalert-deploy.service -n 30 --no-pager
    echo "ERREUR : copie-moi ce qui est affiché au-dessus"
    exit 1
fi
