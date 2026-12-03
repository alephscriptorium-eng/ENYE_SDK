#!/usr/bin/env python3
"""Pruebas de navegador: el juego de verdad, en una página de verdad.

Lo que `node probar.mjs` no puede ver: que el HTML de doble clic se juega entero con el teclado y sin
red, que las intenciones mueven la pantalla, y cómo se porta servido como una web cualquiera.
Si está la carpeta anfitriones/oasis/, también cómo se porta dentro de Oasis con cada perfil de su
simulador; sin ella, esas partes se saltan y lo demás se prueba igual.

Uso:      python3 pruebas/navegador.py            (antes: node construir.mjs)
Requiere: Node 18 o superior, y Python 3 con Playwright y su Chromium
          (pip install playwright && playwright install chromium).
"""
import json, os, subprocess, sys, tempfile, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
SUELTO = RAIZ / 'dist' / 'compila.html'
MODELO = RAIZ / 'terceros' / 'mediapipe' / 'gesture_recognizer.task'
SIM_OASIS = RAIZ / 'anfitriones' / 'oasis' / 'simulador' / 'servidor.mjs'
bien, mal = 0, []


def comprueba(nombre, condicion, detalle=''):
    global bien
    if condicion:
        bien += 1
        print(f'  ok  {nombre}')
    else:
        mal.append(nombre)
        print(f'FALLA {nombre}' + (f'\n      {detalle}' if detalle else ''))


def sondea(marco, expresion, segundos=8):
    """Espera a que una expresión sea cierta sin depender de las navegaciones de la página.

    Un formulario bloqueado por la política deja a Playwright esperando una navegación que no llega:
    wait_for_selector se queda colgado. evaluate no espera a nada.
    """
    limite = time.time() + segundos
    while time.time() < limite:
        if marco.evaluate(expresion):
            return True
        time.sleep(0.1)
    return False


def simulador(perfil, puerto):
    estado = tempfile.mkdtemp(prefix='estado-')
    # Cada arranque con su carpeta de puntuaciones: el salón solo enseña la mejor marca, y una de otra prueba la taparía.
    proceso = subprocess.Popen(['node', str(SIM_OASIS), '--perfil', perfil, '--puerto', str(puerto), '--estado', estado],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(80):
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{puerto}/games', timeout=1)
            return proceso
        except Exception:
            time.sleep(0.1)
    proceso.kill()
    raise SystemExit(f'El simulador no arranca con el perfil {perfil}.')


def web(puerto, entorno=None):
    """Lo nuestro, servido como una web cualquiera: node servir.mjs. Con `entorno`, variables de más (el modelo local)."""
    # Sin modelo salvo que se pida: que el OLLAMA_MODEL de quien lanza las pruebas no cambie lo que se prueba.
    limpio = {k: v for k, v in os.environ.items() if not k.startswith('OLLAMA_')}
    proceso = subprocess.Popen(['node', str(RAIZ / 'servir.mjs'), '--puerto', str(puerto)], env={**limpio, **(entorno or {})},
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(80):
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{puerto}/', timeout=1)
            return proceso
        except Exception:
            time.sleep(0.1)
    proceso.kill()
    raise SystemExit('servir.mjs no arranca.')


# Juega con intenciones hasta que la vista deje de ser una ronda. Devuelve la vista en la que queda.
JUGAR_NIVEL = '''() => { const j = window.juego; j.intenciones.seguir(); j.intenciones.seguir();
  while (j.motor.E.vista === 'ronda') { for (let n = 1; n <= 4 && !j.motor.E.resuelta; n++) j.intenciones.elegir(n); j.intenciones.seguir(); }
  return j.motor.E.vista; }'''
HASTA_EL_FINAL = '''() => { const j = window.juego; let tope = 200;
  while (j.motor.E.vista !== 'final' && tope--) { if (j.motor.E.vista === 'ronda') { for (let n = 1; n <= 4 && !j.motor.E.resuelta; n++) j.intenciones.elegir(n); } j.intenciones.seguir(); }
  return { vista: j.motor.E.vista, puntos: j.motor.E.puntos }; }'''
VISTA = '() => window.juego.motor.E.vista'


def doble_clic(nav):
    print('Doble clic (file://), solo con el teclado')
    pag = nav.new_page()
    pedidos, errores = [], []
    pag.on('request', lambda r: pedidos.append(r.url))
    pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
    pag.on('pageerror', lambda e: errores.append(str(e)))
    pag.goto(SUELTO.as_uri())
    comprueba('arranca en la portada, con el título del pack', pag.locator('h1').inner_text() == '¿Compila?' and pag.title() == '¿Compila?')
    comprueba('no hay nada de Oasis en la página', pag.locator('#scoreSubmit, #volver').count() == 0)

    pag.keyboard.press('Enter')
    comprueba('Enter en la portada lleva al nivel 1', pag.evaluate(VISTA) == 'nivel')
    pag.keyboard.press('Enter')
    comprueba('Enter en el nivel lleva a la primera ronda', pag.evaluate(VISTA) == 'ronda')
    pag.keyboard.press('Enter')
    comprueba('Enter no salta una ronda sin resolver', pag.evaluate('() => window.juego.motor.E.r') == 0)

    rondas = 0
    while pag.evaluate(VISTA) == 'ronda' and rondas < 20:
        for tecla in '1234':
            if pag.locator('.sello').count():
                break
            pag.keyboard.press(tecla)
        rondas += 1
        pag.keyboard.press('Enter')          # el foco está en «Siguiente ronda»
    comprueba('las seis rondas del nivel 1 se resuelven con las teclas 1 a 4', rondas == 6 and pag.evaluate(VISTA) == 'cierre', f'rondas={rondas}')

    # 42 dentro de la página
    comprueba('en el cierre hay caja de 42 con una sola voz', pag.locator('.caja42').count() == 1 and pag.locator('.caja42 form button').count() == 1)
    pag.locator('.sugerencia').first.click()
    pag.wait_for_selector('.respuesta42 .texto')
    pie = pag.locator('.respuesta42 .fuente').inner_text()
    comprueba('una sugerencia tiene respuesta aprobada, y se dice que es el guion de la página',
              'Respuesta aprobada' in pie and 'Guion dentro de la página' in pie, pie)
    pag.fill('.caja42 input', '¿Cuánto cuesta un kilo de naranjas?')
    pag.keyboard.press('Enter')
    pag.wait_for_function("() => document.querySelector('.respuesta42 .fuente') && document.querySelector('.respuesta42 .fuente').textContent.includes('Sin respuesta aprobada')")
    comprueba('lo que no está aprobado no se inventa', 'No tengo nada aprobado' in pag.locator('.respuesta42 .texto').inner_text())
    comprueba('escribir en la caja no mueve el juego', pag.evaluate(VISTA) == 'cierre')

    pag.focus('#pantalla')
    pag.keyboard.press('Enter')
    comprueba('Enter fuera de la caja sigue al nivel 2', pag.evaluate(VISTA) == 'nivel' and pag.evaluate('() => window.juego.motor.E.n') == 1)

    # Intenciones: lo que usarán la cámara y la voz
    pag.keyboard.press('Enter')
    antes = pag.evaluate('() => ({ p: window.juego.motor.E.puntos, f: window.juego.motor.E.fallos })')
    pag.evaluate('() => window.juego.intenciones.marcar(2)')
    comprueba('marcar(2) resalta la segunda opción y no responde',
              pag.locator('.opcion.marcada').count() == 1 and pag.locator('.opcion.marcada').get_attribute('data-pos') == '1'
              and pag.locator('.opcion.fallada, .opcion.acertada').count() == 0
              and pag.evaluate('() => ({ p: window.juego.motor.E.puntos, f: window.juego.motor.E.fallos })') == antes)
    pag.evaluate('() => window.juego.intenciones.soltar()')
    comprueba('soltar() quita la marca', pag.locator('.opcion.marcada').count() == 0)
    comprueba('preguntar() no hace nada si no hay caja de 42 a la vista', pag.evaluate("() => window.juego.intenciones.preguntar('¿Qué es Lean?')") is False)
    pag.evaluate('() => { const i = window.juego.intenciones; for (let n = 1; n <= 4 && !window.juego.motor.E.resuelta; n++) { i.marcar(n); i.sellar(); } }')
    comprueba('marcar y sellar resuelven la ronda y dejan el sello', pag.locator('.sello').count() == 1 and pag.locator('.opcion.acertada').count() == 1)

    fin = pag.evaluate(HASTA_EL_FINAL)
    comprueba('se llega al final con puntos', fin['vista'] == 'final' and fin['puntos'] > 0 and pag.locator('.puntuacion').inner_text() == str(fin['puntos']), str(fin))
    comprueba('la marca se guarda en el navegador y se dice que no sale de él',
              'Marca guardada en este navegador' in pag.locator('.marca-local').inner_text()
              and pag.evaluate("() => localStorage.getItem('juego:compila:mejor')") == str(fin['puntos']))
    pag.get_by_role('button', name='Volver a jugar').click()
    comprueba('volver a jugar deja la partida a cero', pag.evaluate('() => { const e = window.juego.motor.E; return e.vista === "portada" && e.puntos === 0 && e.marcas.length === 0; }'))
    pag.evaluate("() => localStorage.setItem('juego:compila:mejor', '999999')")
    pag.evaluate(HASTA_EL_FINAL)
    comprueba('una marca peor no pisa la mejor', 'sigue siendo 999999' in pag.locator('.marca-local').inner_text()
              and pag.evaluate("() => localStorage.getItem('juego:compila:mejor')") == '999999', pag.locator('.marca-local').inner_text())

    comprueba('en toda la partida no ha salido ni una petición de red', pedidos == [SUELTO.as_uri()], str(pedidos))
    comprueba('sin errores en la consola', not errores, str(errores))
    pag.close()


def dentro_de_oasis(nav, perfil, puerto, espera):
    print(f'Dentro de Oasis, perfil «{perfil}»')
    srv = simulador(perfil, puerto)
    try:
        pag = nav.new_page()
        errores = []
        pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
        pag.goto(f'http://localhost:{puerto}/games/compila')
        marco = next(f for f in pag.frames if '/game-assets/compila/' in f.url)
        marco.wait_for_selector('h1')
        marco.evaluate("() => { window.__violadas = []; document.addEventListener('securitypolicyviolation', (e) => window.__violadas.push(e.effectiveDirective)); }")
        comprueba('el juego arranca dentro del marco, con su enlace de vuelta', marco.locator('#volver').is_visible())
        comprueba('nivel 1 jugado hasta el cierre', marco.evaluate(JUGAR_NIVEL) == 'cierre')
        comprueba('42 tiene dos voces: el guion y el nodo', marco.locator('.caja42 form button').count() == 2)

        marco.locator('.sugerencia').first.click()
        marco.wait_for_selector('.respuesta42 .texto')
        comprueba('el guion responde dentro del marco sin tocar la red ni la política',
                  'Guion dentro de la página' in marco.locator('.respuesta42 .fuente').inner_text()
                  and marco.evaluate('() => window.__violadas.length') == 0 and not errores, str(errores))

        marco.get_by_role('button', name='Preguntar al 42 de este nodo').click()
        marco.wait_for_function(f"() => document.querySelector('.respuesta42 .texto') && document.querySelector('.respuesta42').textContent.includes({espera['nodo']!r})", timeout=8000)
        comprueba(f"el 42 del nodo: «{espera['nodo']}»", True)

        fin = marco.evaluate(HASTA_EL_FINAL)
        comprueba('en el final aparece el formulario de puntos', marco.locator('#scoreSubmit').is_visible() and marco.locator('#scoreInput').input_value() == str(fin['puntos']))
        marco.locator('#scoreSubmit button').click(no_wait_after=True)
        if espera['puntos']:
            pag.wait_for_url('**/games?filter=scoring', timeout=8000)
            comprueba('los puntos llegan al salón de la fama', f">{fin['puntos']}<" in pag.content())
        else:
            visto = sondea(marco, "() => { const a = document.querySelector('.aviso'); return !!a && a.textContent.includes('ha bloqueado el envío'); }")
            comprueba('el envío queda bloqueado y el juego lo dice', visto and pag.url.endswith('/games/compila'))
        pag.close()
    finally:
        srv.kill()


def libre(nav, puerto):
    print('Web servida (node servir.mjs)')
    srv = web(puerto)
    try:
        pag = nav.new_page()
        errores, pedidos = [], []
        pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
        pag.on('request', lambda r: pedidos.append(r.url))
        pag.goto(f'http://localhost:{puerto}/compila.html')
        fin = pag.evaluate(HASTA_EL_FINAL)
        comprueba('se juega entero y guarda la marca en el navegador',
                  fin['vista'] == 'final' and pag.locator('#scoreSubmit').count() == 0 and 'en este navegador' in pag.locator('.marca-local').inner_text())
        comprueba('sin modelo en el servidor, la página lo pregunta una vez y 42 se queda con el guion',
                  pedidos.count(f'http://localhost:{puerto}/42/estado') == 1 and pag.evaluate('() => window.juego.anfitrion.voces.length') == 1, str(pedidos))
        comprueba('sin errores en la consola', not errores, str(errores))
        pag.close()
    finally:
        srv.kill()


def ollama_de_mentira(recibido):
    """Un servidor con la forma de respuesta de Ollama (/api/chat). Apunta en `recibido` lo que le llega."""
    class Falso(BaseHTTPRequestHandler):
        def do_POST(self):
            cuerpo = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode('utf-8'))
            recibido.append({'ruta': self.path, 'cuerpo': cuerpo})
            datos = json.dumps({'model': 'prueba', 'message': {'role': 'assistant', 'content': 'Respuesta del modelo de mentira.'}, 'done': True}).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(datos)))
            self.end_headers()
            self.wfile.write(datos)

        def log_message(self, *_):
            pass

    servidor = ThreadingHTTPServer(('127.0.0.1', 0), Falso)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    return servidor


def modelo_local(nav, puerto):
    print('42 con un modelo de este equipo (servir.mjs con un Ollama de mentira)')
    recibido = []
    falso = ollama_de_mentira(recibido)
    srv = web(puerto, {'OLLAMA_MODEL': 'prueba', 'OLLAMA_URL': f'http://127.0.0.1:{falso.server_address[1]}'})
    sitio = f'http://localhost:{puerto}/'
    try:
        pag = nav.new_page()
        errores, pedidos = [], []
        pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
        pag.on('request', lambda r: pedidos.append(r.url))
        pag.goto(sitio + 'compila.html')
        # La voz llega un instante después de arrancar: se espera a que esté antes de pintar la caja de 42.
        comprueba('la página descubre sola que el servidor tiene modelo', sondea(pag, '() => window.juego.anfitrion.voces.length === 2'))
        comprueba('nivel 1 jugado hasta el cierre', pag.evaluate(JUGAR_NIVEL) == 'cierre')
        boton = pag.get_by_role('button', name='Preguntar al modelo de este equipo')
        comprueba('42 tiene dos voces: el guion y el botón del modelo de este equipo',
                  pag.locator('.caja42 form button').count() == 2 and boton.is_visible())

        boton.click()
        time.sleep(0.3)
        comprueba('con el campo vacío el botón no pregunta nada', recibido == [] and pag.locator('.respuesta42 .texto').count() == 0, str(recibido))

        pag.locator('.caja42 input[name="input"]').fill('¿es obligatorio aceptarlo en los comercios?')
        boton.click()
        llego = sondea(pag, "() => ((document.querySelector('.respuesta42 .texto') || {}).textContent || '') === 'Respuesta del modelo de mentira.'")
        comprueba('una pregunta parecida la redacta el modelo, y la página enseña su respuesta', llego, pag.locator('.respuesta42').inner_text())
        pie = pag.locator('.respuesta42 .fuente').inner_text() if llego else ''
        comprueba('y dice que es un modelo en vivo y que nadie la ha comprobado',
                  'Modelo en vivo (ollama:prueba)' in pie and 'Nadie ha comprobado esta respuesta.' in pie, pie)
        comprueba('al modelo le llega el contexto aprobado del pack',
                  len(recibido) == 1 and recibido[0]['ruta'] == '/api/chat'
                  and '¿Tendrán que aceptarlo todos los comercios?' in recibido[0]['cuerpo']['messages'][0]['content'], str(recibido)[:300])

        pag.locator('.caja42 input[name="input"]').fill('¿Cuándo podré usar el euro digital?')
        boton.click()
        aprobada = sondea(pag, "() => ((document.querySelector('.respuesta42 .texto') || {}).textContent || '').startsWith('Aún no hay fecha.')")
        comprueba('una pregunta idéntica a una aprobada no pasa por el modelo ni lleva su aviso',
                  aprobada and len(recibido) == 1 and 'Nadie ha comprobado' not in pag.locator('.respuesta42 .fuente').inner_text())

        pag.locator('.sugerencia').first.click()
        comprueba('el guion de la página sigue respondiendo sin tocar el servidor',
                  sondea(pag, "() => ((document.querySelector('.respuesta42 .fuente') || {}).textContent || '').includes('Guion dentro de la página')")
                  and pedidos.count(sitio + '42') == 2, str(pedidos))
        comprueba('nada se ha pedido fuera de este sitio, y a él solo la página y las dos direcciones de 42',
                  sorted(set(u for u in pedidos if not u.endswith('/favicon.ico'))) == sorted([sitio + 'compila.html', sitio + '42/estado', sitio + '42']),
                  str(sorted(set(pedidos))))
        comprueba('sin errores en la consola', not errores, str(errores))
        pag.close()
    finally:
        srv.kill()
        falso.shutdown()
        falso.server_close()


def escribe_y4m(ruta, mancha, cuadros=30, ancho=320, alto=240, fps=15):
    """Un vídeo de mentira para la cámara: fondo gris y una mancha clara de 70 × 70 donde diga mancha(i)."""
    croma = bytes([128]) * (ancho // 2 * (alto // 2) * 2)
    with open(ruta, 'wb') as f:
        f.write(f'YUV4MPEG2 W{ancho} H{alto} F{fps}:1 Ip A1:1 C420jpeg\n'.encode())
        for i in range(cuadros):
            luz = bytearray([110]) * (ancho * alto)
            x0, y0 = mancha(i)
            for fila in range(y0, y0 + 70):
                luz[fila * ancho + x0: fila * ancho + x0 + 70] = bytes([235]) * 70
            f.write(b'FRAME\n')
            f.write(luz)
            f.write(croma)
    return ruta


# La imagen se ve en espejo: la zona 3 (abajo a la izquierda en el visor) es abajo a la derecha en el vídeo.
VIDEOS = {
    'zona3': lambda i: (228 + 18 * (i % 2), 162),                    # se agita dentro de la zona 3
    'quieto': lambda i: (228, 162),                                  # está en la zona 3, pero no se mueve
    'cruza': lambda i: ([10, 90, 170, 240, 170, 90][i % 6], 8),      # barre la imagen de lado a lado, deprisa
}
ESPIA = """() => { window.__llamadas = []; const i = window.juego.intenciones;
  for (const n of ['marcar', 'sellar', 'soltar', 'seguir']) { const f = i[n].bind(i);
    i[n] = (...a) => { const r = f(...a); window.__llamadas.push(n + (a.length ? ':' + a[0] : '')); return r; }; } }"""
A_UNA_RONDA = '() => { const j = window.juego; j.intenciones.seguir(); j.intenciones.seguir(); return j.motor.E.vista; }'
ENCENDIDA = '() => window.juego.entradas.movimiento.estado().encendida'
LLAMADAS = '() => window.__llamadas'
RESPONDIDA = "(pos) => { const b = document.querySelector('.opcion[data-pos=\"' + pos + '\"]'); return b.classList.contains('fallada') || b.classList.contains('acertada'); }"


def con_camara(pw, carpeta, nombre):
    video = escribe_y4m(str(Path(carpeta) / f'{nombre}.y4m'), VIDEOS[nombre])
    return pw.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
                                    f'--use-file-for-fake-video-capture={video}'])


def movimiento(pw):
    carpeta = tempfile.mkdtemp(prefix='videos-')

    print('Cámara, sin modelo: una mancha que se agita en la zona 3 (doble clic)')
    nav = con_camara(pw, carpeta, 'zona3')
    pag = nav.new_page()
    errores = []
    pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
    pag.goto(SUELTO.as_uri())
    comprueba('la cámara nace apagada: hay interruptor, no hay visor ni cámara abierta',
              pag.locator('#entrada-movimiento').get_attribute('aria-pressed') == 'false' and pag.locator('.visor').count() == 0 and pag.evaluate(ENCENDIDA) is False)
    pag.evaluate(ESPIA)
    pag.locator('#entrada-movimiento').click()
    comprueba('al pulsar se enciende y aparece el visor, que dice que la imagen no sale',
              sondea(pag, ENCENDIDA) and 'no sale de esta página' in pag.locator('.visor-nota').inner_text())
    comprueba('fuera de una ronda, agitar es seguir: de la portada al nivel',
              sondea(pag, "() => window.juego.motor.E.vista === 'nivel'", 8) and pag.evaluate(LLAMADAS) == ['marcar:3', 'seguir'], str(pag.evaluate(LLAMADAS)))
    time.sleep(2.5)
    comprueba('y sin bajar la mano no encadena otra acción', pag.evaluate(VISTA) == 'nivel' and len(pag.evaluate(LLAMADAS)) == 2)

    pag.locator('#entrada-movimiento').click()            # apagar y volver a encender equivale a bajar la mano
    pag.evaluate('() => { window.juego.intenciones.seguir(); window.__llamadas.length = 0; }')
    comprueba('ya en una ronda', pag.evaluate(VISTA) == 'ronda')
    pag.locator('#entrada-movimiento').click()
    sondea(pag, ENCENDIDA)
    comprueba('la mancha marca la opción 3 y la deja resaltada sin responder',
              sondea(pag, "() => window.__llamadas.includes('marcar:3') && !!document.querySelector('.opcion.marcada[data-pos=\"2\"]')", 8)
              and not pag.evaluate(RESPONDIDA, 2))
    comprueba('si sigue, la sella: la opción 3 queda respondida',
              sondea(pag, "() => window.__llamadas.includes('sellar')", 8) and pag.evaluate(RESPONDIDA, 2)
              and pag.evaluate(LLAMADAS) == ['marcar:3', 'sellar'], str(pag.evaluate(LLAMADAS)))
    comprueba('el visor cambia de fase y resalta su zona', sondea(pag, "() => /fase-(pausa|rearmando)/.test(document.querySelector('.visor').className)"))

    if pag.evaluate('() => window.juego.motor.E.resuelta'):
        pag.keyboard.press('Enter')
    tecla = pag.evaluate("() => 1 + [0, 1, 2, 3].find((p) => !document.querySelector('.opcion[data-pos=\"' + p + '\"]').disabled)")
    pag.keyboard.press(str(tecla))
    comprueba('el teclado sigue vivo con la cámara encendida', pag.evaluate(RESPONDIDA, tecla - 1))

    pistas = pag.evaluate("() => { window.__pistas = document.querySelector('.visor video').srcObject.getTracks(); return window.__pistas.length; }")
    pag.locator('#entrada-movimiento').click()
    comprueba('al apagar se sueltan las pistas de la cámara y desaparece el visor',
              pistas >= 1 and pag.evaluate("() => window.__pistas.every((p) => p.readyState === 'ended')")
              and pag.locator('.visor').count() == 0 and pag.evaluate(ENCENDIDA) is False and pag.locator('#entrada-movimiento').get_attribute('aria-pressed') == 'false')
    comprueba('sin errores en la consola', not errores, str(errores))
    pag.close()

    if not SIM_OASIS.exists():
        return
    print('Cámara, sin modelo: dentro de Oasis upstream, con su política sellada')
    srv = simulador('upstream', 3215)
    try:
        pag = nav.new_page()
        errores = []
        pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
        pag.goto('http://localhost:3215/games/compila')
        marco = next(f for f in pag.frames if '/game-assets/compila/' in f.url)
        marco.wait_for_selector('h1')
        marco.evaluate("() => { window.__violadas = []; document.addEventListener('securitypolicyviolation', (e) => window.__violadas.push(e.effectiveDirective)); }")
        marco.evaluate(A_UNA_RONDA)
        marco.evaluate(ESPIA)
        marco.locator('#entrada-movimiento').click()
        comprueba('la cámara se enciende dentro del marco', sondea(marco, ENCENDIDA))
        comprueba('marca y sella la opción 3 sin violar la política',
                  sondea(marco, "() => window.__llamadas.includes('sellar')", 10) and marco.evaluate(LLAMADAS) == ['marcar:3', 'sellar']
                  and marco.evaluate(RESPONDIDA, 2) and marco.evaluate('() => window.__violadas.length') == 0 and not errores,
                  f"{marco.evaluate(LLAMADAS)} {errores}")
        pag.close()
    finally:
        srv.kill()
    nav.close()

    for nombre, rotulo in (('quieto', 'una mancha quieta en la zona 3'), ('cruza', 'una mancha que cruza la imagen deprisa')):
        print(f'Cámara, sin modelo: {rotulo}')
        nav = con_camara(pw, carpeta, nombre)
        pag = nav.new_page()
        pag.goto(SUELTO.as_uri())
        pag.evaluate(A_UNA_RONDA)
        pag.evaluate(ESPIA)
        pag.locator('#entrada-movimiento').click()
        sondea(pag, ENCENDIDA)
        time.sleep(5)
        comprueba('no marca ni responde nada', pag.evaluate(LLAMADAS) == [] and pag.locator('.opcion.marcada, .opcion.fallada, .opcion.acertada').count() == 0,
                  str(pag.evaluate(LLAMADAS)))
        comprueba('la cámara estaba dando imagen', pag.evaluate("() => document.querySelector('.visor video').videoWidth > 0"))
        nav.close()


ESTADO_VISOR = "() => (document.querySelector('.visor-estado') || {}).textContent || ''"


def sin_camara(nav):
    print('Sin cámara: el juego lo dice y sigue')
    pag = nav.new_page()
    errores = []
    pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
    pag.on('pageerror', lambda e: errores.append(str(e)))
    pag.goto(SUELTO.as_uri())
    comprueba('hay tres interruptores (Agitar, Dedos, Voz) y nacen apagados',
              [b.inner_text() for b in pag.locator('.entradas .interruptor').all()] == ['Agitar', 'Dedos', 'Voz']
              and pag.locator('.interruptor[aria-pressed="true"]').count() == 0)
    comprueba('este navegador no ve ninguna cámara',
              pag.evaluate("async () => (await navigator.mediaDevices.enumerateDevices()).filter((a) => a.kind === 'videoinput').length") == 0)
    pag.evaluate(A_UNA_RONDA)
    pag.locator('#entrada-movimiento').click()
    comprueba('«Agitar» dice que no hay cámara y que se sigue con el teclado',
              sondea(pag, "() => /No hay ninguna cámara conectada\\. El juego sigue con el teclado\\./.test((document.querySelector('.visor-estado') || {}).textContent || '')")
              and pag.evaluate(ENCENDIDA) is False)
    pag.keyboard.press('1')
    comprueba('y el teclado responde con el aviso a la vista', pag.evaluate(RESPONDIDA, 0))
    pag.locator('#entrada-movimiento').click()
    comprueba('al volver a pulsar se cierra el aviso', pag.locator('.visor').count() == 0 and pag.locator('#entrada-movimiento').get_attribute('aria-pressed') == 'false')
    pag.locator('#entrada-manos').click()
    comprueba('«Dedos» con doble clic explica que la página tiene que estar servida',
              sondea(pag, "() => /Con doble clic no se pueden usar las manos/.test((document.querySelector('.visor-estado') || {}).textContent || '')"))
    pag.locator('#entrada-movimiento').click()
    comprueba('una entrada de cámara apaga a la otra', pag.locator('.visor').count() == 1
              and pag.locator('#entrada-manos').get_attribute('aria-pressed') == 'false' and pag.locator('#entrada-movimiento').get_attribute('aria-pressed') == 'true')
    pag.locator('#entrada-movimiento').click()
    comprueba('sin errores en la consola', not errores, str(errores))
    pag.close()


def motor_de_manos(pw):
    print('Dedos: el motor que acompaña a la página')
    srv = web(3216)
    nav = con_camara(pw, tempfile.mkdtemp(prefix='videos-'), 'quieto')
    try:
        pag = nav.new_page()
        pedidos = []
        pag.on('request', lambda r: pedidos.append(r.url))
        pag.add_init_script("window.__camaras = 0; if (navigator.mediaDevices) { const pide = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);"
                            " navigator.mediaDevices.getUserMedia = (...a) => { window.__camaras += 1; return pide(...a); }; }")
        pag.goto('http://localhost:3216/compila.html')
        comprueba('la biblioteca se importa de la carpeta de la página',
                  pag.evaluate("async () => typeof (await import('/terceros/mediapipe/vision_bundle.mjs')).GestureRecognizer.createFromOptions") == 'function')
        comprueba('el binario llega como WebAssembly y este navegador lo compila',
                  pag.evaluate("async () => { const r = await fetch('/terceros/mediapipe/wasm/vision_wasm_internal.wasm');"
                               " if (r.headers.get('content-type') !== 'application/wasm') return r.headers.get('content-type'); await WebAssembly.compileStreaming(r); return 'ok'; }") == 'ok')
        pag.locator('#entrada-manos').click()
        if MODELO.exists():
            comprueba('con el modelo en su sitio, el motor arranca y mira la cámara',
                      sondea(pag, "() => ['sin-mano', 'viendo', 'apuntando', 'marcada'].includes(window.juego.entradas.manos.estado().fase)", 60), pag.evaluate(ESTADO_VISOR))
        else:
            comprueba('sin el modelo, «Dedos» dice cómo traerlo y no llega a pedir la cámara',
                      sondea(pag, "() => /Falta el modelo de gestos.*traer-modelo/.test((document.querySelector('.visor-estado') || {}).textContent || '')")
                      and pag.evaluate('() => window.__camaras') == 0, pag.evaluate(ESTADO_VISOR))
        comprueba('nada se ha pedido fuera de este sitio', all(u.startswith('http://localhost:3216/') for u in pedidos),
                  str([u for u in pedidos if not u.startswith('http://localhost:3216/')]))
        pag.close()
    finally:
        srv.kill()
        nav.close()


RECONOCEDOR_FALSO = """
window.__voz = { arranques: 0, ultimo: null, local: 'unavailable' };
window.SpeechRecognition = class { constructor() { window.__voz.ultimo = this; } start() { window.__voz.arranques += 1; setTimeout(() => this.onstart && this.onstart(), 0); } abort() {} stop() {} };
window.SpeechRecognition.available = async () => window.__voz.local;
window.__dice = (frase, final = true) => { const r = [{ transcript: frase }]; r.isFinal = final; window.__voz.ultimo.onresult({ resultIndex: 0, results: [r] }); };
"""
OIDO = "() => (document.querySelector('.oido') || {}).textContent || ''"


def voz(nav):
    print('Voz, con un reconocedor de mentira (las frases llegan ya reconocidas)')
    pag = nav.new_page()
    errores = []
    pag.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
    pag.on('pageerror', lambda e: errores.append(str(e)))
    pag.add_init_script(RECONOCEDOR_FALSO)
    pag.goto(SUELTO.as_uri())
    pag.evaluate(A_UNA_RONDA)
    pag.locator('#entrada-voz').click()
    comprueba('si la voz saldría del equipo, se pide un sí antes de escuchar',
              sondea(pag, "() => /servicio externo/.test((document.querySelector('.oido-estado') || {}).textContent || '')")
              and pag.evaluate('() => window.__voz.arranques') == 0 and pag.locator('.oido-acciones button').count() == 2)
    pag.get_by_role('button', name='No', exact=True).click()
    comprueba('con un no, no se escucha y la caja se cierra', pag.locator('.oido').count() == 0 and pag.evaluate('() => window.__voz.arranques') == 0)
    pag.locator('#entrada-voz').click()
    pag.get_by_role('button', name='Encender así').click()
    comprueba('con un sí, escucha en castellano y de seguido',
              sondea(pag, "() => /Escuchando\\. La voz se reconoce en un servicio externo\\./.test((document.querySelector('.oido-estado') || {}).textContent || '')")
              and pag.evaluate("() => { const r = window.__voz.ultimo; return r.lang === 'es-ES' && r.continuous === true && !r.processLocally; }"))
    pag.evaluate("() => window.__dice('dos')")
    comprueba('«dos» marca la segunda sin responder', pag.locator('.opcion.marcada').get_attribute('data-pos') == '1' and not pag.evaluate(RESPONDIDA, 1)
              and 'marcada la 2' in pag.evaluate(OIDO))
    pag.evaluate("() => window.__dice('yo creo que la dos es la buena')")
    comprueba('una frase que no es una orden no hace nada, y se dice', 'no es una orden' in pag.evaluate(OIDO) and not pag.evaluate(RESPONDIDA, 1))
    pag.evaluate("() => window.__dice('sello')")
    comprueba('«sello» responde con la marcada', pag.evaluate(RESPONDIDA, 1))
    pag.evaluate("() => { for (let n = 1; n <= 4 && !window.juego.motor.E.resuelta; n++) window.__dice(n + ' sello'); }")
    pag.evaluate("() => window.__dice('siguiente')")
    comprueba('«siguiente» pasa de ronda', pag.evaluate('() => window.juego.motor.E.r') == 1)
    pag.evaluate('() => window.__voz.ultimo.onend()')
    comprueba('cuando el navegador corta la escucha, se vuelve a arrancar', sondea(pag, '() => window.__voz.arranques === 2'))
    pag.evaluate("() => window.__dice('pregunta qué es Lean')")
    comprueba('una pregunta fuera del cierre no se pierde en silencio', '42 solo escucha al cerrar' in pag.evaluate(OIDO))
    pag.evaluate("() => { const j = window.juego; while (j.motor.E.vista === 'ronda') { for (let n = 1; n <= 4 && !j.motor.E.resuelta; n++) j.intenciones.elegir(n); j.intenciones.seguir(); } }")
    pag.evaluate("() => window.__dice('Pregunta: ¿Qué es Lean?')")
    comprueba('en el cierre, «pregunta…» llega a 42 y responde', sondea(pag, "() => !!document.querySelector('.respuesta42 .texto')")
              and pag.locator('.caja42 input').input_value() == '¿Qué es Lean?')
    pag.evaluate("() => window.__voz.ultimo.onerror({ error: 'audio-capture' })")
    comprueba('sin micrófono, lo dice y deja de escuchar',
              'No hay ningún micrófono conectado. El juego sigue con el teclado.' in pag.evaluate(OIDO)
              and pag.evaluate('() => window.juego.entradas.voz.estado().encendida') is False)
    pag.locator('#entrada-voz').click()
    pag.evaluate("() => { window.__voz.local = 'available'; }")
    pag.locator('#entrada-voz').click()
    comprueba('si el navegador sabe reconocer en el equipo, se le pide así y no hace falta el sí',
              sondea(pag, "() => /Escuchando\\. La voz se reconoce en este equipo\\./.test((document.querySelector('.oido-estado') || {}).textContent || '')")
              and pag.evaluate('() => window.__voz.ultimo.processLocally === true') and pag.locator('.oido-acciones button').count() == 0)
    comprueba('sin errores en la consola', not errores, str(errores))
    pag.close()


def modo_de_ajuste(pw):
    print('Modo de ajuste (?ajuste): números a la vista y un registro que se puede copiar')
    nav = con_camara(pw, tempfile.mkdtemp(prefix='videos-'), 'zona3')
    pag = nav.new_page()
    pag.goto(SUELTO.as_uri() + '?ajuste')
    pag.evaluate(A_UNA_RONDA)
    pag.evaluate(ESPIA)
    pag.locator('#entrada-movimiento').click()
    comprueba('el visor enseña lo que mide cada zona', sondea(pag, "() => /zonas\\s+\\d\\.\\d\\d \\d\\.\\d\\d \\d\\.\\d\\d \\d\\.\\d\\d/.test((document.querySelector('.visor-datos') || {}).textContent || '')", 8))
    sondea(pag, "() => window.__llamadas.includes('sellar')", 10)
    pag.get_by_role('button', name='Copiar registro').click()
    registro = pag.locator('.visor-copia').input_value()
    comprueba('el registro trae los ajustes, muestras de las zonas y cada intención con su momento',
              all(t in registro for t in ['"que":"ajustes"', '"tMarca":500', '"que":"muestra"', '"que":"marcar","n":3,"vale":true', '"que":"sellar"']), registro[:300])
    pag.close()
    pag = nav.new_page()
    pag.goto(SUELTO.as_uri() + '?ajuste&tMarca=6000')
    pag.evaluate(A_UNA_RONDA)
    pag.evaluate(ESPIA)
    pag.locator('#entrada-movimiento').click()
    sondea(pag, ENCENDIDA)
    time.sleep(4)
    comprueba('un número cambiado en la dirección manda: con tMarca=6000 no llega a marcar en 4 s', pag.evaluate(LLAMADAS) == [], str(pag.evaluate(LLAMADAS)))
    nav.close()


def main():
    if not SUELTO.exists():
        raise SystemExit('Falta dist/compila.html. Ejecuta antes: node construir.mjs')
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        print(f'Chromium {nav.version}')
        doble_clic(nav)
        if SIM_OASIS.exists():
            dentro_de_oasis(nav, 'upstream', 3211, {'nodo': 'sirve los juegos sellados', 'puntos': False})
            dentro_de_oasis(nav, 'fork', 3212, {'nodo': 'no tiene todavía una ruta', 'puntos': True})
            dentro_de_oasis(nav, 'propuesta', 3213, {'nodo': '42 simulada.', 'puntos': True})
        libre(nav, 3214)
        modelo_local(nav, 3217)
        sin_camara(nav)
        voz(nav)
        nav.close()
        movimiento(pw)
        modo_de_ajuste(pw)
        motor_de_manos(pw)
    print(f'\n{bien} comprobaciones bien, {len(mal)} mal.')
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    main()
