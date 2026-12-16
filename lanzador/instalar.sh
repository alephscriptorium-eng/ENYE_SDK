#!/usr/bin/env bash
# instalar.sh — pone «Ñ · juegos» en este equipo desde ñ-sdk, sin nada más: las órdenes en ~/.local/bin, el servidor
# local de los juegos (unidad enye.service, :3010), el icono «Ñ · juegos» en el menú y en el escritorio (abre el panel)
# y el tipo de fichero .enye (doble clic → su instalador). Idempotente: se puede repetir.
#   bash lanzador/instalar.sh            instala o repara
#   bash lanzador/instalar.sh deshacer   lo quita todo (las órdenes, la unidad, el icono y el tipo); no toca los juegos
# Fuera de este repo solo hace falta, para que los paneles se vean con su marco, la plantilla ox-tui.sh de lanzador-sdk
# (sin ella sale un panel plano), y terminator para las ventanas.
set -euo pipefail
AQUI="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
BIN="$HOME/.local/bin"
APPS="$HOME/.local/share/applications"
ICONOS="$HOME/.local/share/icons"
MIME="$HOME/.local/share/mime"
UNIDADES="$HOME/.config/systemd/user"
ESC="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Escritorio")"
ORDENES=(enye enye-juegos enye-backlog enye-instalar-ventana)

if [ "${1:-}" = deshacer ]; then
  systemctl --user stop enye.service 2>/dev/null || true
  for o in "${ORDENES[@]}"; do [ "$(readlink "$BIN/$o" 2>/dev/null)" = "$AQUI/$o" ] && rm -f "$BIN/$o"; done
  rm -f "$UNIDADES/enye.service" "$APPS/enye-juegos.desktop" "$ESC/enye-juegos.desktop" "$APPS/enye-instalar.desktop" \
        "$ICONOS/enye-juegos.svg" "$MIME/packages/enye.xml" "$ICONOS/hicolor/scalable/mimetypes/application-vnd.enye+zip.svg"
  systemctl --user daemon-reload 2>/dev/null || true
  update-mime-database "$MIME" 2>/dev/null || true
  update-desktop-database "$APPS" 2>/dev/null || true
  echo "deshecho: órdenes, unidad, icono y tipo .enye. Los juegos de ~/juegos-enye y la biblioteca se quedan."
  exit 0
fi

mkdir -p "$BIN" "$APPS" "$ICONOS/hicolor/scalable/mimetypes" "$MIME/packages" "$UNIDADES" "$ESC"

# 1) Las órdenes, enlazadas: viven aquí y se actualizan con el repo.
for o in "${ORDENES[@]}"; do chmod +x "$AQUI/$o"; ln -sfn "$AQUI/$o" "$BIN/$o"; done

# 2) El servidor local de los juegos (enye servir), como unidad de usuario. No se arranca: lo enciende quien juega.
cat > "$UNIDADES/enye.service" <<'UNIT'
[Unit]
Description=Ñ · juegos: el servidor local de Ñ_SDK (http://localhost:3010)

[Service]
EnvironmentFile=-%h/.config/enye-sdk/env
ExecStart=%h/.local/bin/enye servir
Restart=on-failure
RestartSec=2
UNIT
systemctl --user daemon-reload 2>/dev/null || true

# 3) El icono «Ñ · juegos»: abre el panel en una ventana maximizada.
cp "$AQUI/enye-juegos.svg" "$ICONOS/enye-juegos.svg"
cat > "$APPS/enye-juegos.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Ñ · juegos
Comment=La biblioteca de juegos de Ñ_SDK: qué juegos hay y por dónde se juega cada uno
Exec=terminator --maximise --title=Ñ·juegos -x $BIN/enye-juegos panel
Icon=$ICONOS/enye-juegos.svg
Terminal=false
Categories=Game;
Keywords=enye;ñ;juegos;biblioteca;panel;42;
StartupNotify=true
Actions=catalogo;apagar;estado;

[Desktop Action catalogo]
Name=Catálogo en la web
Exec=xdg-open https://alephscriptorium-eng.github.io/ENYE_SDK/catalogo.html

[Desktop Action apagar]
Name=Apagar el servidor local
Exec=$BIN/enye off

[Desktop Action estado]
Name=Estado del servidor local
Exec=$BIN/enye aviso
DESKTOP
chmod +x "$APPS/enye-juegos.desktop"
cp "$APPS/enye-juegos.desktop" "$ESC/enye-juegos.desktop"; chmod +x "$ESC/enye-juegos.desktop"
gio set "$ESC/enye-juegos.desktop" metadata::trusted true 2>/dev/null || true

# 4) El tipo .enye: un zip con su icono, y el doble clic abre su instalador en una ventana.
cp "$AQUI/tipo-enye.svg" "$ICONOS/hicolor/scalable/mimetypes/application-vnd.enye+zip.svg"
cat > "$MIME/packages/enye.xml" <<'XML'
<?xml version="1.0" encoding="UTF-8"?>
<mime-info xmlns="http://www.freedesktop.org/standards/shared-mime-info">
  <mime-type type="application/vnd.enye+zip">
    <comment>Paquete de «Ñ · juegos»</comment>
    <sub-class-of type="application/zip"/>
    <icon name="application-vnd.enye+zip"/>
    <generic-icon name="application-vnd.enye+zip"/>
    <glob pattern="*.enye"/>
  </mime-type>
</mime-info>
XML
cat > "$APPS/enye-instalar.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Paquete de «Ñ · juegos»
Comment=Un juego o una app exportada para «Ñ · juegos»: abre su instalador, que enseña lo que trae y pide un sí
Exec=$BIN/enye-instalar-ventana %f
Icon=application-vnd.enye+zip
Terminal=false
Categories=Game;
MimeType=application/vnd.enye+zip;
NoDisplay=true
DESKTOP
update-mime-database "$MIME" 2>/dev/null || true
update-desktop-database "$APPS" 2>/dev/null || true
xdg-mime default enye-instalar.desktop application/vnd.enye+zip 2>/dev/null || true

if command -v desktop-file-validate >/dev/null; then
  desktop-file-validate "$APPS/enye-juegos.desktop" && desktop-file-validate "$APPS/enye-instalar.desktop"
fi
command -v ox-tui.sh >/dev/null || echo "aviso: falta ox-tui.sh (sale de lanzador-sdk): los paneles saldrán planos"
command -v terminator >/dev/null || echo "aviso: falta terminator: el icono no podrá abrir su ventana"
echo "listo: ${ORDENES[*]} en $BIN · enye.service · icono «Ñ · juegos» · tipo .enye"
