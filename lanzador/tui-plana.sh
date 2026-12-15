# tui-plana.sh — el panel sin plantilla: las mismas funciones tui_* que ox-tui.sh (de lanzador-sdk), en texto llano.
# Lo carga enye-juegos solo si no encuentra ox-tui.sh (ni en OX_TUI ni en el PATH): se ve peor y funciona igual.
# shellcheck shell=bash
TUI_ANCHO="${TUI_ANCHO:-78}"; TUI_PAGINA="${TUI_PAGINA:-5}"; TUI_POR_QUE=""; TUI_OPCIONES=(); TUI_ESTRELLA=1
TUI_V=''; TUI_T=''; TUI_N=''
tui_largo() { local LC_ALL=C.UTF-8; printf '%s' "${#1}"; }
tui_rep()   { local i s=''; for ((i = 0; i < $1; i++)); do s+="$2"; done; printf '%s' "$s"; }
tui_cabecera() { printf '\n== %s%s ==\n' "$1" "${2:+ · $2}"; echo '   (panel plano: falta ox-tui.sh, que sale de lanzador-sdk)'; }
tui_sep()   { printf -- '--%s\n' "${1:+ $1}"; }
tui_pie()   { :; }
tui_linea() { printf ' %s\n' "$1"; }
tui_punto() { printf '  • %s\n' "$1"; }
tui_opcion() { if [ "$1" = "$TUI_ESTRELLA" ]; then printf ' *%-3s%s  [Intro]\n' "$1" "$2"; else printf '  %-3s%s\n' "$1" "$2"; fi; }
tui_correr() { printf '\n$ %s\n' "${1##*/}${2:+ ${*:2}}"; "$@" || printf '  ✗ salió con %s\n' "$?"; }
tui_confirmar() {
  local r; printf '\n  ⚠ %s  [s/N] ' "$1"; read -r r || return 1
  case "$r" in s|S|si|sí|SI|y) return 0 ;; *) echo '  no se ha tocado nada'; return 1 ;; esac
}
tui_pausa() { local _r; printf '\nIntro vuelve al panel '; read -r _r || return 1; }
tui_bucle() {
  local pintar=$1 ejecutar=$2 op i total
  while true; do
    TUI_OPCIONES=(); TUI_ESTRELLA=1; TUI_POR_QUE=''
    "$pintar"; total=${#TUI_OPCIONES[@]}
    tui_sep
    for ((i = 1; i <= total; i++)); do tui_opcion "$i" "${TUI_OPCIONES[i-1]%%|*}"; done
    tui_linea "Intro la marcada · número · x salir"
    printf '> '; read -r op || { echo; break; }
    case "$op" in
      '')          "$ejecutar" "$TUI_ESTRELLA"; tui_pausa || break ;;
      x|q|0|salir) break ;;
      *[!0-9]*)    echo "  no es una opción"; tui_pausa || break ;;
      *)           if [ "$op" -ge 1 ] && [ "$op" -le "$total" ]; then "$ejecutar" "$op"; else echo "  no hay opción $op"; fi
                   tui_pausa || break ;;
    esac
  done
}
