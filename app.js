const COPOS_DE_NIEVE = 70;
const CLAVE_PROGRESO = "navidad-nico";
const MILISEGUNDOS_DE_ENCENDIDO = 3000;
const SEGUNDOS_ENTRE_PRIMERA_Y_ULTIMA_LUZ = 1.3;
const MARGEN_FIN_DE_TEXTO = 8;
const MILISEGUNDOS_PARA_DESTAPAR = 520;
const DESTELLOS_POR_REGALO = 9;
const DESTELLOS_CON_MOVIMIENTO_REDUCIDO = 5;
const ESPACIO_SVG = "http://www.w3.org/2000/svg";
// Lo que sale de cada regalo al abrirlo por primera vez: estrellas de la carta, corazones del deseo.
const DESTELLOS = {
  carta: {
    trazo: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    colores: ["#F2C14E", "#FFFFFF", "#F2C14E"],
  },
  deseo: {
    trazo: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
    colores: ["#F29BB5", "#C2283A", "#FF6B7A"],
  },
};
const MILISEGUNDOS_HASTA_LA_ESTRELLA = 1700;
const MILISEGUNDOS_MAXIMOS_DE_CIERRE = 400;
const SEGUNDOS_ENTRE_ADORNOS = 0.45;
const ESTROFAS_ESCALONADAS = 6;
const SALIDA = "cubic-bezier(.16, 1, .3, 1)";
const GRADOS_DEL_BALANCEO = [0, 10, -7, 4, -2, 0];
const SALTO_DE_LULA = [
  { transform: "translateY(0)" },
  { transform: "translateY(-13px)", offset: 0.3 },
  { transform: "translateY(0)", offset: 0.55 },
  { transform: "translateY(-5px)", offset: 0.75 },
  { transform: "translateY(0)" },
];

// Para revisar: ?vista=encendido, carta, deseo o recuerdo1 … recuerdo5 abren ese estado;
// ?vista=medio muestra los cinco adornos ya vistos y ?vista=final, todo abierto.
// ?vista=vidrio deja el vidrio empañado ya escrito y ?vista=vidrio-medio, a medio limpiar.
const vista = new URLSearchParams(location.search).get("vista");
const vistaDelVidrio = Boolean(vista) && vista.startsWith("vidrio");

const escena = document.getElementById("escena");
const cuadro = document.getElementById("cuadro");
const cuadroTitulo = document.getElementById("cuadro-titulo");
const cuadroDetalle = document.getElementById("cuadro-detalle");
const cuadroCuerpo = document.getElementById("cuadro-cuerpo");
const botonEncender = document.getElementById("encender");
const botonMusica = document.getElementById("musica");
const pista = document.getElementById("pista");
const adornos = [...document.querySelectorAll(".adorno")];
const regaloCarta = document.getElementById("regalo-carta");
const regaloDeseo = document.getElementById("regalo-deseo");
const cuerpoDeLula = document.querySelector(".lula-cuerpo");
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

const progreso = leerProgreso();
// La celebración ocurre una sola vez: cuando abre lo último en esta visita.
let celebrado = adornos.length === progreso.vistos.size && progreso.carta && progreso.deseo;
let destapando = false;

/* Progreso: qué abrió ya. Se guarda para que, si vuelve otro día, no tenga que empezar de cero. */

function leerProgreso() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_PROGRESO)) ?? {};
    return {
      vistos: new Set(guardado.vistos ?? []),
      carta: Boolean(guardado.carta),
      deseo: Boolean(guardado.deseo),
    };
  } catch {
    return { vistos: new Set(), carta: false, deseo: false };
  }
}

function guardarProgreso() {
  if (vista) return;
  try {
    localStorage.setItem(CLAVE_PROGRESO, JSON.stringify({
      vistos: [...progreso.vistos],
      carta: progreso.carta,
      deseo: progreso.deseo,
    }));
  } catch {
    // Sin almacenamiento disponible, el progreso dura solo esta visita.
  }
}

const adornosPendientes = () => adornos.length - progreso.vistos.size;
const todoAbierto = () => adornosPendientes() === 0 && progreso.carta && progreso.deseo;

function textoDePendientes(pendientes) {
  return pendientes === 1 ? "te falta 1 adorno" : `te faltan ${pendientes} adornos`;
}

function textoDePista() {
  const pendientes = adornosPendientes();
  if (todoAbierto()) return CONTENIDO.cierre;
  if (pendientes === adornos.length) return "Toca los adornos del árbol.";
  if (pendientes > 0) {
    const texto = textoDePendientes(pendientes);
    return `${texto[0].toUpperCase()}${texto.slice(1)}.`;
  }
  if (!progreso.carta) return "Ya puedes abrir el regalo con tu nombre.";
  return "Queda un regalo más.";
}

function marcarRegalo(regalo, { cerrado, abierto }) {
  regalo.classList.toggle("cerrado", cerrado);
  regalo.classList.toggle("abierto", abierto);
  regalo.classList.toggle("listo", !cerrado && !abierto);
  regalo.setAttribute("aria-disabled", String(cerrado));
}

// Cada cambio de la pista llega con un movimiento corto, para que se note que cambió.
function mostrarPista(texto) {
  if (pista.textContent === texto) return;
  pista.textContent = texto;
  if (sinMovimiento || !escena.classList.contains("lista")) return;
  pista.animate(
    [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
    { duration: 450, easing: SALIDA },
  );
}

function actualizarEscena() {
  adornos.forEach((adorno, indice) => adorno.classList.toggle("visto", progreso.vistos.has(indice)));
  marcarRegalo(regaloCarta, { cerrado: adornosPendientes() > 0, abierto: progreso.carta });
  marcarRegalo(regaloDeseo, { cerrado: !progreso.carta, abierto: progreso.deseo });
  pista.classList.toggle("cierre", todoAbierto());
  mostrarPista(textoDePista());
}

function avisarQueEstaCerrado(regalo) {
  const pendientes = adornosPendientes();
  mostrarPista(pendientes > 0
    ? `Primero los adornos: ${textoDePendientes(pendientes)}.`
    : "Primero el regalo con tu nombre.");
  if (!sinMovimiento) regalo.classList.add("niega");
}

function celebrarSiTermino() {
  if (celebrado || !todoAbierto()) return;
  celebrado = true;
  escena.classList.add("celebra");
  saltarLula();
}

/* Movimientos que responden a un toque */

function balancear(adorno) {
  if (sinMovimiento) return;
  adorno.animate(
    GRADOS_DEL_BALANCEO.map((grados) => ({ transform: `rotate(${grados}deg)` })),
    { duration: 1100, easing: "ease-out" },
  );
}

function saltarLula() {
  if (sinMovimiento) return;
  cuerpoDeLula.animate(SALTO_DE_LULA, { duration: 620, easing: "ease-out" });
}

function crearDestello(trazo, color) {
  const destello = document.createElementNS(ESPACIO_SVG, "svg");
  destello.setAttribute("viewBox", "0 0 24 24");
  destello.setAttribute("aria-hidden", "true");
  destello.classList.add("destello");
  const figura = document.createElementNS(ESPACIO_SVG, "path");
  figura.setAttribute("d", trazo);
  figura.setAttribute("fill", color);
  destello.append(figura);
  return destello;
}

// Del regalo recién abierto sale un puñado de figuras en abanico, una sola vez.
// Con movimiento reducido no viajan: aparecen alrededor de la caja y se desvanecen.
function soltarDestellos(regalo, { trazo, colores }) {
  const tapa = regalo.querySelector(".tapa").getBoundingClientRect();
  const marco = escena.getBoundingClientRect();
  const cantidad = sinMovimiento ? DESTELLOS_CON_MOVIMIENTO_REDUCIDO : DESTELLOS_POR_REGALO;

  for (let indice = 0; indice < cantidad; indice++) {
    const destello = crearDestello(trazo, colores[indice % colores.length]);
    const tamano = 12 + Math.random() * 12;
    const angulo = -Math.PI / 2 + (indice / (cantidad - 1) - 0.5) * 1.9 + (Math.random() - 0.5) * 0.25;
    const distancia = 55 + Math.random() * 70;
    const dx = Math.cos(angulo) * distancia;
    const dy = Math.sin(angulo) * distancia;
    const giro = (Math.random() - 0.5) * 80;
    destello.style.width = destello.style.height = `${tamano}px`;
    destello.style.left = `${tapa.left + tapa.width / 2 - marco.left - tamano / 2}px`;
    destello.style.top = `${tapa.top - marco.top - tamano / 2}px`;
    escena.append(destello);

    const quieto = `translate(${dx}px, ${dy}px)`;
    const cuadros = sinMovimiento
      ? [
        { opacity: 0, transform: quieto },
        { opacity: 1, transform: quieto, offset: 0.3 },
        { opacity: 0, transform: quieto },
      ]
      // Salen rápido y frenan; después se quedan un momento a la vista y se apagan al final.
      : [
        { opacity: 0, transform: "translate(0, 0) scale(.3)", easing: SALIDA },
        { opacity: 1, transform: `translate(${dx * 0.85}px, ${dy * 0.85}px) scale(1) rotate(${giro * 0.6}deg)`, offset: 0.45, easing: "ease-in" },
        { opacity: 0, transform: `translate(${dx}px, ${dy - 18}px) scale(.7) rotate(${giro}deg)` },
      ];
    destello
      .animate(cuadros, { duration: 1300 + Math.random() * 500, delay: indice * 45, fill: "both" })
      .finished.then(() => destello.remove());
  }
}

// La tapa se levanta, salen las estrellas o los corazones y el cuadro aparece un instante después.
// Un regalo ya abierto se vuelve a leer sin ceremonia.
function destapar(regalo, abrir, destellos) {
  if (destapando) return;
  if (regalo.classList.contains("abierto")) {
    abrir();
    return;
  }
  destapando = true;
  regalo.classList.remove("listo");
  regalo.classList.add("abierto", "destapando");
  soltarDestellos(regalo, destellos);
  setTimeout(() => {
    destapando = false;
    abrir();
  }, MILISEGUNDOS_PARA_DESTAPAR);
}

/* Cuadro */

function marcarSiHayMasTexto() {
  const porLeer = cuadroCuerpo.scrollHeight - cuadroCuerpo.scrollTop - cuadroCuerpo.clientHeight;
  cuadro.classList.toggle("hay-mas", porLeer > MARGEN_FIN_DE_TEXTO);
}

function crearFoto(foto) {
  const imagen = document.createElement("img");
  imagen.className = "cuadro-foto";
  imagen.src = foto.archivo;
  imagen.alt = foto.descripcion;
  // La foto cambia el alto del contenido cuando termina de cargar.
  imagen.addEventListener("load", marcarSiHayMasTexto);
  return imagen;
}

function crearParrafo(texto, indice) {
  const parrafo = document.createElement("p");
  parrafo.textContent = texto;
  // Las primeras estrofas llegan una tras otra; el resto, junto con la última escalonada.
  parrafo.style.setProperty("--i", Math.min(indice, ESTROFAS_ESCALONADAS));
  return parrafo;
}

// El cuadro crece desde el centro de lo que se tocó. La animación de entrada deforma
// la caja, así que se mide con la animación en pausa.
function situarOrigen(origen) {
  cuadro.style.animation = "none";
  const caja = cuadro.getBoundingClientRect();
  const desde = origen.getBoundingClientRect();
  cuadro.style.setProperty("--origen-x", `${desde.left + desde.width / 2 - caja.left}px`);
  cuadro.style.setProperty("--origen-y", `${desde.top + desde.height / 2 - caja.top}px`);
  cuadro.style.animation = "";
}

function abrirCuadro({ titulo, detalle = "", parrafos, foto }, origen) {
  cuadroTitulo.textContent = titulo;
  cuadroDetalle.textContent = detalle;
  cuadroDetalle.hidden = !detalle;
  const contenido = parrafos.map(crearParrafo);
  if (foto) contenido.unshift(crearFoto(foto));
  cuadroCuerpo.replaceChildren(...contenido);
  cuadro.classList.remove("cerrando");
  cuadro.showModal();
  situarOrigen(origen);
  cuadroCuerpo.scrollTop = 0;
  marcarSiHayMasTexto();
}

function terminarCierre() {
  if (!cuadro.classList.contains("cerrando")) return;
  cuadro.classList.remove("cerrando");
  cuadro.close();
}

function cerrarCuadro() {
  if (!cuadro.open || cuadro.classList.contains("cerrando")) return;
  cuadro.classList.add("cerrando");
  // Si la animación de salida no llegara a terminar, el cuadro se cierra igual.
  setTimeout(terminarCierre, MILISEGUNDOS_MAXIMOS_DE_CIERRE);
}

function abrirRecuerdo(indice) {
  const adorno = adornos[indice];
  progreso.vistos.add(indice);
  guardarProgreso();
  // Se marca como visto al tocarlo: deja de mecerse y da un último balanceo.
  adorno.classList.add("visto");
  balancear(adorno);
  abrirCuadro(CONTENIDO.recuerdos[indice], adorno.querySelector(".bola"));
}

function abrirCarta() {
  progreso.carta = true;
  guardarProgreso();
  abrirCuadro(CONTENIDO.carta, regaloCarta);
}

function abrirDeseo() {
  progreso.deseo = true;
  guardarProgreso();
  abrirCuadro(CONTENIDO.deseo, regaloDeseo);
}

function alActivar(elemento, accion) {
  elemento.addEventListener("click", accion);
  elemento.addEventListener("keydown", (evento) => {
    if (evento.key !== "Enter" && evento.key !== " ") return;
    evento.preventDefault();
    accion();
  });
}

function prepararRegalo(regalo, abrir, destellos) {
  alActivar(regalo, () => {
    if (regalo.classList.contains("cerrado")) return avisarQueEstaCerrado(regalo);
    destapar(regalo, abrir, destellos);
  });
  regalo.addEventListener("animationend", () => regalo.classList.remove("niega", "destapando"));
}

/* Encendido */

function ordenarLuces() {
  const alturas = [...document.querySelectorAll(".luz")].map((luz) => Number(luz.getAttribute("cy")));
  const masBaja = Math.max(...alturas);
  const tramo = masBaja - Math.min(...alturas);
  document.querySelectorAll(".luz").forEach((luz, indice) => {
    const espera = ((masBaja - alturas[indice]) / tramo) * SEGUNDOS_ENTRE_PRIMERA_Y_ULTIMA_LUZ;
    luz.style.setProperty("--t", `${espera.toFixed(2)}s`);
  });
}

// Cada adorno empieza a mecerse un poco después que el anterior, para que no vayan al compás.
function desfasarAdornos() {
  adornos.forEach((adorno, indice) => {
    adorno.style.setProperty("--m", `${(indice * SEGUNDOS_ENTRE_ADORNOS).toFixed(2)}s`);
  });
}

function encenderArbol() {
  escena.classList.add("encendido");
  document.querySelectorAll(".tocable").forEach((elemento) => elemento.setAttribute("tabindex", "0"));
  botonEncender.hidden = true;
  botonMusica.hidden = false;
  document.getElementById("despues").hidden = false;
  // Terminado el encendido, adornos y regalos responden sin espera.
  setTimeout(() => escena.classList.add("lista"), sinMovimiento ? 0 : MILISEGUNDOS_DE_ENCENDIDO);
  // Lula salta cuando se enciende la estrella.
  setTimeout(saltarLula, MILISEGUNDOS_HASTA_LA_ESTRELLA);
  Musica.iniciar();
}

// La página abre con el vidrio empañado: hasta limpiarlo no se puede encender el árbol.
function cubrirConVidrio() {
  const pie = document.querySelector(".pie");
  escena.classList.add("con-vidrio");
  pie.inert = true;
  Vidrio.iniciar({
    yaEscrito: vistaDelVidrio,
    alDerretir({ porAtajo }) {
      escena.classList.remove("con-vidrio");
      pie.inert = false;
      // Quien usó el botón en lugar del dedo sigue en el siguiente paso.
      if (porAtajo) botonEncender.focus({ preventScroll: true });
    },
  });
  if (vista === "vidrio-medio") setTimeout(Vidrio.simularPasadas, 500);
}

function iniciarNieve() {
  const lienzo = document.getElementById("nieve");
  const pincel = lienzo.getContext("2d");
  let ancho = 0;
  let alto = 0;

  function ajustar() {
    ancho = lienzo.width = escena.clientWidth;
    alto = lienzo.height = escena.clientHeight;
  }
  ajustar();

  const copos = Array.from({ length: COPOS_DE_NIEVE }, () => ({
    x: Math.random() * ancho,
    y: Math.random() * alto,
    radio: 1 + Math.random() * 2.2,
    caida: 0.3 + Math.random() * 0.8,
    vaiven: Math.random() * Math.PI * 2,
  }));

  function dibujar() {
    pincel.clearRect(0, 0, ancho, alto);
    pincel.fillStyle = "rgba(255,255,255,.85)";
    for (const copo of copos) {
      pincel.beginPath();
      pincel.arc(copo.x, copo.y, copo.radio, 0, Math.PI * 2);
      pincel.fill();
    }
  }

  function avanzar() {
    for (const copo of copos) {
      copo.y += copo.caida;
      copo.vaiven += 0.01;
      copo.x += Math.sin(copo.vaiven) * 0.3;
      if (copo.y > alto + 4) {
        copo.y = -4;
        copo.x = Math.random() * ancho;
      }
    }
    dibujar();
    requestAnimationFrame(avanzar);
  }

  // Cambiar el tamaño del lienzo lo borra: sin animación hay que volver a pintarlo.
  addEventListener("resize", () => {
    ajustar();
    if (sinMovimiento) dibujar();
  });

  if (sinMovimiento) {
    dibujar();
    return;
  }
  avanzar();
}

/* Arranque */

adornos.forEach((adorno, indice) => {
  adorno.setAttribute("aria-label", `Recuerdo: ${CONTENIDO.recuerdos[indice].titulo}`);
  alActivar(adorno, () => abrirRecuerdo(indice));
});

prepararRegalo(regaloCarta, abrirCarta, DESTELLOS.carta);
prepararRegalo(regaloDeseo, abrirDeseo, DESTELLOS.deseo);

botonEncender.addEventListener("click", encenderArbol);
botonMusica.addEventListener("click", () => {
  botonMusica.setAttribute("aria-pressed", String(Musica.alternar()));
});

document.getElementById("lula").addEventListener("click", saltarLula);

document.getElementById("cuadro-cerrar").addEventListener("click", cerrarCuadro);
cuadro.addEventListener("click", (evento) => {
  if (evento.target === cuadro) cerrarCuadro();
});
// Escape y el gesto de volver también pasan por la animación de salida.
cuadro.addEventListener("cancel", (evento) => {
  evento.preventDefault();
  cerrarCuadro();
});
// Al terminar la salida (encogerse o, con movimiento reducido, fundirse) el cuadro se cierra.
cuadro.addEventListener("animationend", (evento) => {
  if (evento.target === cuadro) terminarCierre();
});
// La escena refleja lo abierto recién al volver a ella.
cuadro.addEventListener("close", () => {
  actualizarEscena();
  celebrarSiTermino();
});
cuadroCuerpo.addEventListener("scroll", marcarSiHayMasTexto, { passive: true });

ordenarLuces();
desfasarAdornos();
actualizarEscena();
// La nieve cae desde el primer momento, detrás del vidrio.
iniciarNieve();

if (!vista || vistaDelVidrio) cubrirConVidrio();
if (vista && !vistaDelVidrio) encenderArbol();
if (vista === "carta") abrirCarta();
if (vista === "deseo") abrirDeseo();
if (vista && vista.startsWith("recuerdo")) abrirRecuerdo(Number(vista.slice(8)) - 1);
if (vista === "final") {
  adornos.forEach((_, indice) => progreso.vistos.add(indice));
  progreso.carta = progreso.deseo = true;
  actualizarEscena();
}
if (vista === "medio") {
  adornos.forEach((_, indice) => progreso.vistos.add(indice));
  actualizarEscena();
}
