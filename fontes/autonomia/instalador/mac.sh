#!/bin/bash
# Cria Autonomia-Mac.pkg. Roda no Mac. Uso: instalador/mac.sh 1.0.0
set -euo pipefail
cd "$(dirname "$0")/.."
V=$1; T=$(mktemp -d); mkdir -p saida "$T/m.iconset" "$T/s" "$T/r"
A="$T/raiz/Applications/Autonomia.app/Contents"; mkdir -p "$A/MacOS" "$A/Resources"
for s in 16 32 128 256 512; do sips -z $s $s tela/icone.png --out "$T/m.iconset/icon_${s}x$s.png" >/dev/null; done
for s in 16 32 128 256; do d=$((s*2)); sips -z $d $d tela/icone.png --out "$T/m.iconset/icon_${s}x$s@2x.png" >/dev/null; done
iconutil -c icns "$T/m.iconset" -o "$A/Resources/autonomia.icns"
lipo -create -output "$A/MacOS/autonomia-motor" pronto/mac-arm64 pronto/mac-amd64
clang -fobjc-arc -O2 -Wall -arch arm64 -arch x86_64 -mmacosx-version-min=12.0 -framework Cocoa -framework WebKit -o "$A/MacOS/autonomia" instalador/Janela.m
[ -n "${PROVA:-}" ] && clang -DPROVA -fobjc-arc -arch arm64 -arch x86_64 -mmacosx-version-min=12.0 -framework Cocoa -framework WebKit -o "$PROVA" instalador/Janela.m
cat > "$A/Info.plist" <<X
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>CFBundleName</key><string>Autonomia</string><key>CFBundleIdentifier</key><string>br.com.veigasoftwares.autonomia</string><key>CFBundleExecutable</key><string>autonomia</string><key>CFBundleIconFile</key><string>autonomia</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>$V</string><key>CFBundleVersion</key><string>$V</string><key>LSMinimumSystemVersion</key><string>12.0</string><key>LSMultipleInstancesProhibited</key><true/><key>NSPrincipalClass</key><string>NSApplication</string><key>LSApplicationCategoryType</key><string>public.app-category.medical</string><key>CFBundleDevelopmentRegion</key><string>pt-BR</string><key>CFBundleLocalizations</key><array><string>pt-BR</string></array><key>NSHighResolutionCapable</key><true/><key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/><key>NSAllowsArbitraryLoadsInWebContent</key><true/></dict></dict></plist>
X
chmod 755 "$A/MacOS/"*; codesign -f -s - "$A/MacOS/autonomia-motor"; codesign -f -s - "$T/raiz/Applications/Autonomia.app"
printf '#!/bin/bash\npkill -f /Applications/Autonomia.app/Contents/MacOS/ >/dev/null 2>&1\nexit 0\n' > "$T/s/preinstall"
cat > "$T/s/postinstall" <<'X'
#!/bin/bash
u=$(stat -f %Su /dev/console)
if [ -n "$u" ] && [ "$u" != root ] && [ "$u" != loginwindow ]; then
  (sleep 2; launchctl asuser "$(id -u "$u")" sudo -u "$u" open /Applications/Autonomia.app) >/dev/null 2>&1 </dev/null &
fi
exit 0
X
chmod 755 "$T/s/"*
pkgbuild --analyze --root "$T/raiz" "$T/c.plist" >/dev/null; plutil -replace 0.BundleIsRelocatable -bool NO "$T/c.plist"
pkgbuild --root "$T/raiz" --component-plist "$T/c.plist" --scripts "$T/s" --identifier br.com.veigasoftwares.autonomia.pkg --version "$V" --install-location / "$T/autonomia.pkg"
echo "<html><meta charset=utf-8><body style='font:14px -apple-system'><h2>O Autonomia foi instalado</h2><p>Ele abre sozinho em alguns segundos. Depois, use o ícone na pasta Aplicativos.</p><p>Pode fechar esta janela.</p></body></html>" > "$T/r/fim.html"
cat > "$T/a.xml" <<X
<?xml version="1.0" encoding="utf-8"?><installer-gui-script minSpecVersion="2"><title>Autonomia $V</title><conclusion file="fim.html" mime-type="text/html"/><options customize="never" require-scripts="false" hostArchitectures="arm64,x86_64"/><choices-outline><line choice="c"/></choices-outline><choice id="c"><pkg-ref id="br.com.veigasoftwares.autonomia.pkg"/></choice><pkg-ref id="br.com.veigasoftwares.autonomia.pkg" version="$V">autonomia.pkg</pkg-ref></installer-gui-script>
X
productbuild --distribution "$T/a.xml" --package-path "$T" --resources "$T/r" saida/Autonomia-Mac.pkg
