#!/usr/bin/env python3
"""Mide qué deja hacer cada anfitrión a la página de un juego.

Mete una página sonda (sonda.html) como si fuera un juego en una copia temporal del repo
y la abre en cinco sitios: dentro del marco de Oasis con cada perfil de su simulador (fork, upstream,
propuesta), servida suelta en 127.0.0.1 (node servir.mjs) y con doble clic (file://). La cámara y
el micrófono son simulados y el permiso se concede solo: mide lo que deja la plataforma, no el aviso
real al usuario.

Uso:      python3 medidas/medir.py                 mide y lo enseña
          python3 medidas/medir.py --comprobar     mide y compara con medidas/resultado.json
          python3 medidas/medir.py --salida medidas/resultado.json     mide y lo guarda
Requiere: Node 18 o superior, y Python 3 con Playwright y su Chromium
          (pip install playwright && playwright install chromium).
No modifica el repo: trabaja sobre una copia.
"""
import argparse, datetime, json, shutil, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

AQUI = Path(__file__).resolve().parent
BANDERAS = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']


def prepara(raiz: Path) -> Path:
    """Copia lo que el simulador necesita y le registra la sonda como un juego más."""
    copia = Path(tempfile.mkdtemp(prefix='sonda-')) / 'repo'
    for parte in ('anfitriones', 'ia', 'packs', 'dist'):
        shutil.copytree(raiz / parte, copia / parte)
    shutil.copy(raiz / 'servir.mjs', copia / 'servir.mjs')
    registro = copia / 'anfitriones' / 'oasis' / 'registro.json'
    datos = json.loads(registro.read_text(encoding='utf-8'))
    modelo = datos['juegos'][0]
    datos['juegos'].append({**modelo, 'id': 'sonda', 'puntuable': False})
    registro.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding='utf-8')
    juegos = copia / 'dist' / 'oasis' / 'src' / 'games'
    destino = juegos / 'sonda'
    destino.mkdir(parents=True)
    shutil.copy(AQUI / 'sonda.html', destino / 'index.html')
    shutil.copy(juegos / modelo['id'] / 'thumbnail.svg', destino / 'thumbnail.svg')
    (destino / 'mod.js').write_text('export const ok = 1;\n', encoding='utf-8')
    return copia


def arranca(copia: Path, perfil: str, puerto: int) -> subprocess.Popen:
    # Sin perfil se arranca lo nuestro (servir.mjs); con perfil, el simulador de Oasis.
    orden = (['node', str(copia / 'anfitriones' / 'oasis' / 'simulador' / 'servidor.mjs'), '--perfil', perfil, '--puerto', str(puerto),
              '--estado', str(copia.parent / 'estado')] if perfil else ['node', str(copia / 'servir.mjs'), '--puerto', str(puerto)])
    proceso = subprocess.Popen(orden, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(80):
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{puerto}/' + ('games' if perfil else ''), timeout=1)
            return proceso
        except Exception:
            time.sleep(0.1)
    proceso.kill()
    raise SystemExit(f'No arranca {perfil or "servir.mjs"} en el puerto {puerto}.')


def espera(marco):
    # Se sondea con evaluate: wait_for_function con texto usa eval y la CSP del juego lo corta.
    for _ in range(300):
        r = marco.evaluate('() => window.__sonda || null')
        if r:
            return r
        time.sleep(0.1)
    raise SystemExit('La sonda no termina en ' + marco.url)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--raiz', type=Path, default=AQUI.parent, help='carpeta del repo (por defecto, la de este)')
    ap.add_argument('--salida', type=Path, default=None, help='fichero JSON donde guardar el resultado')
    ap.add_argument('--comprobar', action='store_true', help='comparar con medidas/resultado.json y fallar si algo cambia')
    ap.add_argument('--puerto', type=int, default=3201, help='primer puerto de los cuatro que usa')
    a = ap.parse_args()
    if not (a.raiz / 'dist' / 'oasis' / 'src' / 'games').exists():
        raise SystemExit(f'No hay nada construido en {a.raiz}. Ejecuta antes: node construir.mjs')

    copia = prepara(a.raiz.resolve())
    res = {}
    with sync_playwright() as pw:
        nav = pw.chromium.launch(args=BANDERAS)
        version = nav.version
        casos = [('Oasis fork 1.2.3 (marco)', 'fork'), ('Oasis upstream 1.4.3 (marco)', 'upstream'), ('Oasis + propuesta (marco)', 'propuesta')]
        for i, (nombre, perfil) in enumerate(casos):
            srv = arranca(copia, perfil, a.puerto + i)
            try:
                pag = nav.new_page()
                pag.goto(f'http://127.0.0.1:{a.puerto + i}/games/sonda')
                marco = next(f for f in pag.frames if '/game-assets/sonda/' in f.url)
                res[nombre] = espera(marco)
                pag.close()
            finally:
                srv.kill()
        srv = arranca(copia, None, a.puerto + 3)   # lo nuestro: sirve dist/ sin marco ni política
        try:
            pag = nav.new_page()
            pag.goto(f'http://127.0.0.1:{a.puerto + 3}/oasis/src/games/sonda/index.html')
            res['Web servida en 127.0.0.1'] = espera(pag.main_frame)
            pag.close()
        finally:
            srv.kill()
        pag = nav.new_page()
        pag.goto((copia / 'dist' / 'oasis' / 'src' / 'games' / 'sonda' / 'index.html').as_uri())
        res['Doble clic (file://)'] = espera(pag.main_frame)
        pag.close()
        nav.close()

    print(f'Chromium {version} · {datetime.date.today().isoformat()} · cámara y micrófono simulados')
    for clave in next(iter(res.values())):
        print(f'\n· {clave}')
        for nombre, r in res.items():
            print(f'    {nombre:30s} {r.get(clave)}')
    if a.salida:
        a.salida.write_text(json.dumps({'fecha': datetime.date.today().isoformat(), 'navegador': f'Chromium {version}',
                                        'nota': 'cámara y micrófono simulados; permiso concedido automáticamente',
                                        'resultado': res}, ensure_ascii=False, indent=1), encoding='utf-8')
    shutil.rmtree(copia.parent, ignore_errors=True)

    if a.comprobar:
        # Se compara el veredicto de cada casilla (sí, NO, cortado…), no el texto del error, que cambia con el navegador.
        veredicto = lambda v: str(v).split(':')[0].split('(')[0].split('—')[0].strip()
        antes = json.loads((AQUI / 'resultado.json').read_text(encoding='utf-8'))['resultado']
        casillas, cambios = 0, []
        for nombre, fila in antes.items():
            for clave, valor in fila.items():
                casillas += 1
                ahora = res.get(nombre, {}).get(clave)
                if veredicto(ahora) != veredicto(valor):
                    cambios.append(f'{nombre} · {clave}: era «{veredicto(valor)}», ahora «{veredicto(ahora)}»')
        print(f'\n{casillas - len(cambios)} casillas coinciden con resultado.json, {len(cambios)} cambian.')
        for c in cambios:
            print('  ' + c)
        sys.exit(1 if cambios else 0)


if __name__ == '__main__':
    main()
