// Vidrio empañado: la página abre cubierta de escarcha. «Para Nico» se escribe en ella
// y se limpia con el dedo para descubrir el árbol. Todo lo que se dibuja después de la
// escarcha la borra; nada vuelve a empañar el vidrio.
const Vidrio = (() => {
  const TEXTO = "Para Nico";
  const INCLINACION_DEL_TEXTO = -0.09;
  const ALTURA_DEL_TEXTO = 0.37;
  const MILISEGUNDOS_DE_ESCRITURA = 2000;
  const MILISEGUNDOS_DE_DESHIELO = 1500;
  const MILISEGUNDOS_MAXIMOS_POR_LA_LETRA = 1500;
  const DENSIDAD_MAXIMA = 2;
  const RADIO_DEL_DEDO = 42;
  const PARTE_LIMPIA_PARA_DERRETIR = 0.4;
  const COLUMNAS = 10;
  const FILAS = 18;
  const HELECHOS = 46;
  const GOTAS_TRAS_ESCRIBIR = 4;
  const GOTAS_MAXIMAS = 14;
  const PROBABILIDAD_DE_GOTA_POR_TRAMO = 0.07;

  const movimientoReducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celdasLimpias = new Set();
  const gotas = [];

  let vidrio;
  let escarcha;
  let pincel;
  let pincelDeGotas;
  let sello;
  let ancho = 0;
  let alto = 0;
  let ultimoPunto = null;
  let derretido = false;
  let gotasEnMarcha = false;
  let alDerretir = () => {};

  const alAzar = (minimo, maximo) => minimo + Math.random() * (maximo - minimo);

  /* Lienzos */

  function medir() {
    const densidad = Math.min(devicePixelRatio || 1, DENSIDAD_MAXIMA);
    ancho = vidrio.clientWidth;
    alto = vidrio.clientHeight;
    for (const contexto of [pincel, pincelDeGotas]) {
      contexto.canvas.width = ancho * densidad;
      contexto.canvas.height = alto * densidad;
      contexto.setTransform(densidad, 0, 0, densidad, 0, 0);
    }
  }

  // Un borrador redondo de borde suave, dibujado una vez y estampado en cada pasada.
  function crearSello() {
    const lado = 128;
    const lienzo = document.createElement("canvas");
    lienzo.width = lienzo.height = lado;
    const contexto = lienzo.getContext("2d");
    const mancha = contexto.createRadialGradient(lado / 2, lado / 2, 0, lado / 2, lado / 2, lado / 2);
    mancha.addColorStop(0, "rgba(0,0,0,1)");
    mancha.addColorStop(0.6, "rgba(0,0,0,1)");
    mancha.addColorStop(1, "rgba(0,0,0,0)");
    contexto.fillStyle = mancha;
    contexto.fillRect(0, 0, lado, lado);
    return lienzo;
  }

  function borrar(x, y, radio) {
    pincel.drawImage(sello, x - radio, y - radio, radio * 2, radio * 2);
  }

  /* Escarcha */

  function pintarVaho() {
    // Más fino en el centro: la silueta del árbol se adivina detrás.
    const centro = Math.max(ancho, alto) * 0.6;
    const fondo = pincel.createRadialGradient(ancho / 2, alto * 0.55, 0, ancho / 2, alto * 0.55, centro);
    fondo.addColorStop(0, "rgba(196,208,238,.9)");
    fondo.addColorStop(0.6, "rgba(211,221,245,.97)");
    fondo.addColorStop(1, "rgba(228,235,251,1)");
    pincel.fillStyle = fondo;
    pincel.fillRect(0, 0, ancho, alto);

    for (let i = 0; i < 240; i++) {
      const x = alAzar(0, ancho);
      const y = alAzar(0, alto);
      const radio = alAzar(14, 70);
      const mancha = pincel.createRadialGradient(x, y, 0, x, y, radio);
      mancha.addColorStop(0, `rgba(255,255,255,${alAzar(0.05, 0.16).toFixed(2)})`);
      mancha.addColorStop(1, "rgba(255,255,255,0)");
      pincel.fillStyle = mancha;
      pincel.fillRect(x - radio, y - radio, radio * 2, radio * 2);
    }
  }

  // Reflejo del vidrio: dos franjas diagonales muy tenues.
  function pintarReflejo() {
    pincel.save();
    pincel.translate(ancho / 2, alto / 2);
    pincel.rotate(-0.5);
    for (const [desvio, grosor] of [[-alto * 0.16, alto * 0.11], [alto * 0.08, alto * 0.04]]) {
      const franja = pincel.createLinearGradient(0, desvio - grosor, 0, desvio + grosor);
      franja.addColorStop(0, "rgba(255,255,255,0)");
      franja.addColorStop(0.5, "rgba(255,255,255,.1)");
      franja.addColorStop(1, "rgba(255,255,255,0)");
      pincel.fillStyle = franja;
      pincel.fillRect(-alto, desvio - grosor, alto * 2, grosor * 2);
    }
    pincel.restore();
  }

  // Un cristal de hielo: un tallo con ramas a 60° que a su vez se ramifican.
  function pintarHelecho(x, y, angulo, largo, nivel) {
    const finX = x + Math.cos(angulo) * largo;
    const finY = y + Math.sin(angulo) * largo;
    pincel.lineWidth = 0.5 + nivel * 0.3;
    pincel.strokeStyle = `rgba(255,255,255,${(0.2 + nivel * 0.13).toFixed(2)})`;
    pincel.beginPath();
    pincel.moveTo(x, y);
    pincel.lineTo(finX, finY);
    pincel.stroke();
    if (nivel === 0) return;

    const ramas = 5 + nivel;
    for (let rama = 1; rama <= ramas; rama++) {
      const tramo = rama / (ramas + 1);
      const largoDeRama = largo * 0.42 * (1 - tramo * 0.6);
      for (const lado of [-1, 1]) {
        pintarHelecho(
          x + (finX - x) * tramo,
          y + (finY - y) * tramo,
          angulo + lado * (Math.PI / 3),
          largoDeRama,
          nivel - 1,
        );
      }
    }
  }

  // Los cristales crecen desde los bordes hacia adentro.
  function pintarHelechos() {
    for (let i = 0; i < HELECHOS; i++) {
      const enLateral = Math.random() < alto / (ancho + alto);
      const x = enLateral ? (Math.random() < 0.5 ? 0 : ancho) : alAzar(0, ancho);
      const y = enLateral ? alAzar(0, alto) : (Math.random() < 0.5 ? 0 : alto);
      const haciaElCentro = Math.atan2(alto / 2 - y, ancho / 2 - x);
      pintarHelecho(x, y, haciaElCentro + alAzar(-0.7, 0.7), alAzar(40, 120), 2);
    }
  }

  function pintarBrillos() {
    pincel.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 1600; i++) {
      pincel.fillRect(alAzar(0, ancho), alAzar(0, alto), 1, 1);
    }
    // Destellos en cruz, como hielo que atrapa la luz
    pincel.strokeStyle = "rgba(255,255,255,.75)";
    pincel.lineWidth = 0.8;
    pincel.beginPath();
    for (let i = 0; i < 36; i++) {
      const x = alAzar(0, ancho);
      const y = alAzar(0, alto);
      const brazo = alAzar(2, 5);
      pincel.moveTo(x - brazo, y);
      pincel.lineTo(x + brazo, y);
      pincel.moveTo(x, y - brazo);
      pincel.lineTo(x, y + brazo);
    }
    pincel.stroke();
  }

  // El hielo es más grueso en los bordes.
  function pintarBordes() {
    const borde = pincel.createRadialGradient(
      ancho / 2, alto / 2, Math.min(ancho, alto) * 0.34,
      ancho / 2, alto / 2, Math.max(ancho, alto) * 0.7,
    );
    borde.addColorStop(0, "rgba(255,255,255,0)");
    borde.addColorStop(1, "rgba(255,255,255,.85)");
    pincel.fillStyle = borde;
    pincel.fillRect(0, 0, ancho, alto);
  }

  function pintarEscarcha() {
    pincel.globalCompositeOperation = "source-over";
    pincel.clearRect(0, 0, ancho, alto);
    pintarVaho();
    pintarReflejo();
    pintarHelechos();
    pintarBrillos();
    pintarBordes();
    // De aquí en adelante todo borra.
    pincel.globalCompositeOperation = "destination-out";
    pincel.fillStyle = "#000";
  }

  /* Escritura: el texto se borra de la escarcha de izquierda a derecha */

  function escribir({ deUnaVez }) {
    pincel.font = '100px "Berkshire Swash", Georgia, serif';
    const tamano = (ancho * 0.8 / pincel.measureText(TEXTO).width) * 100;
    const fuente = `${tamano.toFixed(1)}px "Berkshire Swash", Georgia, serif`;
    pincel.font = fuente;
    const mitad = pincel.measureText(TEXTO).width / 2 + 16;
    const centroY = alto * ALTURA_DEL_TEXTO;
    let desde = -mitad;
    let inicio = 0;

    function trazar(ahora) {
      if (derretido) return;
      inicio ||= ahora;
      const avance = deUnaVez ? 1 : Math.min((ahora - inicio) / MILISEGUNDOS_DE_ESCRITURA, 1);
      const hasta = -mitad + avance * mitad * 2;
      pincel.save();
      pincel.translate(ancho / 2, centroY);
      pincel.rotate(INCLINACION_DEL_TEXTO);
      pincel.beginPath();
      pincel.rect(desde, -tamano, hasta - desde + 1, tamano * 2);
      pincel.clip();
      pincel.font = fuente;
      pincel.textAlign = "center";
      pincel.textBaseline = "middle";
      pincel.fillText(TEXTO, 0, 0);
      pincel.restore();
      desde = hasta;
      if (avance < 1) {
        requestAnimationFrame(trazar);
        return;
      }
      vidrio.classList.add("escrito");
      // Unas gotas escurren de las letras recién escritas.
      for (let i = 0; i < GOTAS_TRAS_ESCRIBIR; i++) {
        soltarGota(ancho / 2 + alAzar(-mitad, mitad) * 0.8, centroY + tamano * 0.3, alAzar(200, 2600));
      }
    }
    requestAnimationFrame(trazar);
  }

  /* Gotas: bajan por el vidrio y dejan un hilo limpio */

  function soltarGota(x, y, espera = 0) {
    if (movimientoReducido || derretido || gotas.length >= GOTAS_MAXIMAS) return;
    gotas.push({
      x,
      y,
      espera,
      radio: alAzar(1.8, 3.2),
      velocidad: alAzar(35, 95),
      porBajar: alAzar(alto * 0.12, alto * 0.45),
      fase: alAzar(0, Math.PI * 2),
    });
    if (gotasEnMarcha) return;
    gotasEnMarcha = true;
    let anterior = 0;
    requestAnimationFrame(function mover(ahora) {
      const transcurrido = Math.min(ahora - (anterior || ahora), 50);
      anterior = ahora;
      moverGotas(transcurrido);
      if (gotas.length > 0 && !derretido) {
        requestAnimationFrame(mover);
        return;
      }
      gotasEnMarcha = false;
      pincelDeGotas.clearRect(0, 0, ancho, alto);
    });
  }

  function moverGotas(milisegundos) {
    pincelDeGotas.clearRect(0, 0, ancho, alto);
    for (let i = gotas.length - 1; i >= 0; i--) {
      const gota = gotas[i];
      if (gota.espera > 0) {
        gota.espera -= milisegundos;
        continue;
      }
      // Una gota no baja pareja: se frena y vuelve a soltarse.
      gota.fase += milisegundos * 0.004;
      const paso = gota.velocidad * (0.25 + 0.75 * Math.abs(Math.sin(gota.fase))) * (milisegundos / 1000);
      gota.y += paso;
      gota.x += Math.sin(gota.fase * 1.7) * 0.12;
      gota.porBajar -= paso;
      borrar(gota.x, gota.y, gota.radio * 1.3);
      if (gota.porBajar <= 0 || gota.y > alto) {
        gotas.splice(i, 1);
        continue;
      }
      pintarGota(gota);
    }
  }

  function pintarGota({ x, y, radio }) {
    pincelDeGotas.fillStyle = "rgba(235,241,255,.55)";
    pincelDeGotas.beginPath();
    pincelDeGotas.ellipse(x, y, radio, radio * 1.4, 0, 0, Math.PI * 2);
    pincelDeGotas.fill();
    pincelDeGotas.fillStyle = "rgba(255,255,255,.9)";
    pincelDeGotas.beginPath();
    pincelDeGotas.arc(x - radio * 0.3, y - radio * 0.5, radio * 0.3, 0, Math.PI * 2);
    pincelDeGotas.fill();
  }

  /* Limpieza con el dedo */

  function marcarCeldas(x, y) {
    const alcance = RADIO_DEL_DEDO * 0.7;
    for (const [dx, dy] of [[0, 0], [alcance, 0], [-alcance, 0], [0, alcance], [0, -alcance]]) {
      const columna = Math.floor(((x + dx) / ancho) * COLUMNAS);
      const fila = Math.floor(((y + dy) / alto) * FILAS);
      if (columna < 0 || columna >= COLUMNAS || fila < 0 || fila >= FILAS) continue;
      celdasLimpias.add(fila * COLUMNAS + columna);
    }
  }

  function limpiarTramo(a, b) {
    const pasos = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (RADIO_DEL_DEDO / 3)));
    for (let paso = 0; paso <= pasos; paso++) {
      const x = a.x + ((b.x - a.x) * paso) / pasos;
      const y = a.y + ((b.y - a.y) * paso) / pasos;
      borrar(x, y, RADIO_DEL_DEDO);
      marcarCeldas(x, y);
    }
    if (Math.random() < PROBABILIDAD_DE_GOTA_POR_TRAMO) {
      soltarGota(b.x + alAzar(-0.6, 0.6) * RADIO_DEL_DEDO, b.y + RADIO_DEL_DEDO * 0.8);
    }
    if (celdasLimpias.size / (COLUMNAS * FILAS) >= PARTE_LIMPIA_PARA_DERRETIR) derretir(b);
  }

  function puntoDe(evento) {
    const caja = escarcha.getBoundingClientRect();
    return { x: evento.clientX - caja.left, y: evento.clientY - caja.top };
  }

  /* Deshielo: el vidrio se despeja desde el último punto tocado */

  function derretir(desde, { porAtajo = false } = {}) {
    if (derretido) return;
    derretido = true;
    vidrio.classList.add("derretido");
    alDerretir({ porAtajo });
    if (movimientoReducido) {
      vidrio.classList.add("sin-deshielo");
      setTimeout(() => vidrio.remove(), 400);
      return;
    }
    const alcance = Math.hypot(Math.max(desde.x, ancho - desde.x), Math.max(desde.y, alto - desde.y)) * 1.35;
    let inicio = 0;
    requestAnimationFrame(function despejar(ahora) {
      inicio ||= ahora;
      const avance = Math.min((ahora - inicio) / MILISEGUNDOS_DE_DESHIELO, 1);
      // Arranca despacio y acelera: el calor tarda en ganar.
      const radio = Math.max(avance * avance * (3 - 2 * avance) * alcance, 1);
      const claro = pincel.createRadialGradient(desde.x, desde.y, radio * 0.65, desde.x, desde.y, radio);
      claro.addColorStop(0, "rgba(0,0,0,1)");
      claro.addColorStop(1, "rgba(0,0,0,0)");
      pincel.fillStyle = claro;
      pincel.fillRect(0, 0, ancho, alto);
      if (avance < 1) {
        requestAnimationFrame(despejar);
        return;
      }
      vidrio.remove();
    });
  }

  function escucharElDedo() {
    escarcha.addEventListener("pointerdown", (evento) => {
      evento.preventDefault();
      escarcha.setPointerCapture(evento.pointerId);
      ultimoPunto = puntoDe(evento);
      limpiarTramo(ultimoPunto, ultimoPunto);
    });
    escarcha.addEventListener("pointermove", (evento) => {
      if (!ultimoPunto || derretido) return;
      const punto = puntoDe(evento);
      limpiarTramo(ultimoPunto, punto);
      ultimoPunto = punto;
    });
    for (const fin of ["pointerup", "pointercancel"]) {
      escarcha.addEventListener(fin, () => { ultimoPunto = null; });
    }
    document.getElementById("vidrio-limpiar").addEventListener("click", () => {
      derretir({ x: ancho / 2, y: alto / 2 }, { porAtajo: true });
    });
  }

  // Girar el teléfono cambia el ancho: el vidrio se vuelve a empañar, ya escrito.
  // Un cambio solo de alto (la barra del navegador que se esconde) no debe deshacer lo limpiado.
  function rehacerAlCambiarDeTamano() {
    addEventListener("resize", () => {
      if (derretido || vidrio.clientWidth === ancho) return;
      celdasLimpias.clear();
      gotas.length = 0;
      medir();
      pintarEscarcha();
      escribir({ deUnaVez: true });
    });
  }

  return {
    // Cubre la escena. yaEscrito salta la escritura; alDerretir avisa cuando empieza el deshielo.
    iniciar({ yaEscrito = false, alDerretir: aviso = () => {} } = {}) {
      vidrio = document.getElementById("vidrio");
      escarcha = document.getElementById("escarcha");
      pincel = escarcha.getContext("2d");
      pincelDeGotas = document.getElementById("gotas").getContext("2d");
      alDerretir = aviso;
      sello = crearSello();
      vidrio.hidden = false;
      medir();
      pintarEscarcha();
      escucharElDedo();
      rehacerAlCambiarDeTamano();
      // La letra del título tiene que estar cargada antes de escribir con ella.
      const limite = new Promise((listo) => setTimeout(listo, MILISEGUNDOS_MAXIMOS_POR_LA_LETRA));
      Promise.race([document.fonts.load('80px "Berkshire Swash"'), limite])
        .then(() => escribir({ deUnaVez: yaEscrito || movimientoReducido }));
    },

    // Para revisar: deja el vidrio a medio limpiar.
    simularPasadas() {
      limpiarTramo({ x: ancho * 0.2, y: alto * 0.62 }, { x: ancho * 0.8, y: alto * 0.55 });
      limpiarTramo({ x: ancho * 0.8, y: alto * 0.55 }, { x: ancho * 0.3, y: alto * 0.72 });
      limpiarTramo({ x: ancho * 0.45, y: alto * 0.2 }, { x: ancho * 0.55, y: alto * 0.48 });
    },
  };
})();
