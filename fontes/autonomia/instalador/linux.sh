#!/bin/bash
# Cria Autonomia-Linux.deb. Uso: instalador/linux.sh 1.0.0
set -euo pipefail
cd "$(dirname "$0")/.."
V=$1; M=$(mktemp -d)/m; mkdir -p saida "$M/opt/autonomia" "$M/usr/bin" "$M/usr/share/applications" "$M/usr/share/icons/hicolor/512x512/apps" "$M/usr/share/icons/hicolor/scalable/apps" "$M/DEBIAN"
install -m755 pronto/linux "$M/opt/autonomia/autonomia"; ln -s /opt/autonomia/autonomia "$M/usr/bin/autonomia"
cp tela/icone.png "$M/usr/share/icons/hicolor/512x512/apps/autonomia.png"; cp tela/icone.svg "$M/usr/share/icons/hicolor/scalable/apps/autonomia.svg"
printf '[Desktop Entry]\nType=Application\nName=Autonomia\nComment=Comunicação para quem não fala\nExec=/opt/autonomia/autonomia\nIcon=autonomia\nCategories=Utility;Accessibility;\n' > "$M/usr/share/applications/autonomia.desktop"
printf 'Package: autonomia\nVersion: %s\nArchitecture: amd64\nMaintainer: Veiga Softwares <veiganeto46@gmail.com>\nHomepage: https://www.veigasoftwares.com.br/autonomia/\nSection: utils\nPriority: optional\nRecommends: microsoft-edge-stable | google-chrome-stable | chromium | www-browser, espeak-ng\nDescription: Comunicacao para quem nao fala\n' "$V" > "$M/DEBIAN/control"
dpkg-deb --root-owner-group -Zxz -b "$M" saida/Autonomia-Linux.deb
