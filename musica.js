// «Noche de paz» (Franz Gruber, 1818, dominio público) tocada como caja musical.
// El sonido se genera en el navegador: no hay archivo de audio que cargar.

const Musica = (() => {
  const FRECUENCIAS = {
    C3: 130.81, F3: 174.61, G3: 196.0,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0,
    A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
  };

  const SEGUNDOS_POR_CORCHEA = 0.36;
  const CORCHEAS_POR_COMPAS = 6;
  const OCTAVA_ARRIBA = 2;
  const VOLUMEN = 0.9;
  const MARGEN_DE_AVISO = 1; // segundos antes del final en que se programa la siguiente vuelta

  // Cada nota: [altura, duración en corcheas]. null es silencio.
  const MELODIA = [
    ["G4", 3], ["A4", 1], ["G4", 2], ["E4", 6],
    ["G4", 3], ["A4", 1], ["G4", 2], ["E4", 6],
    ["D5", 4], ["D5", 2], ["B4", 6],
    ["C5", 4], ["C5", 2], ["G4", 6],
    ["A4", 4], ["A4", 2], ["C5", 3], ["B4", 1], ["A4", 2],
    ["G4", 3], ["A4", 1], ["G4", 2], ["E4", 6],
    ["A4", 4], ["A4", 2], ["C5", 3], ["B4", 1], ["A4", 2],
    ["G4", 3], ["A4", 1], ["G4", 2], ["E4", 6],
    ["D5", 4], ["D5", 2], ["F5", 3], ["D5", 1], ["B4", 2],
    ["C5", 6], ["E5", 6],
    ["C5", 2], ["G4", 2], ["E4", 2], ["G4", 3], ["F4", 1], ["D4", 2],
    ["C4", 6], [null, 6],
  ];

  // Una nota grave por compás.
  const BAJOS = [
    "C3", "C3", "C3", "C3", "G3", "G3", "C3", "C3",
    "F3", "F3", "C3", "C3", "F3", "F3", "C3", "C3",
    "G3", "G3", "C3", "C3", "C3", "G3", "C3", null,
  ];

  let contexto = null;
  let salida = null;
  let inicioSiguienteVuelta = 0;
  let temporizador = null;
  let sonando = true;

  function tocarNota(frecuencia, cuando, volumen, caida) {
    const oscilador = contexto.createOscillator();
    const envolvente = contexto.createGain();
    oscilador.type = "sine";
    oscilador.frequency.value = frecuencia;
    envolvente.gain.setValueAtTime(0.0001, cuando);
    envolvente.gain.exponentialRampToValueAtTime(volumen, cuando + 0.012);
    envolvente.gain.exponentialRampToValueAtTime(0.0001, cuando + caida);
    oscilador.connect(envolvente).connect(salida);
    oscilador.start(cuando);
    oscilador.stop(cuando + caida + 0.05);
  }

  function programarVuelta() {
    let cuando = inicioSiguienteVuelta;
    for (const [altura, corcheas] of MELODIA) {
      if (altura) {
        const frecuencia = FRECUENCIAS[altura] * OCTAVA_ARRIBA;
        tocarNota(frecuencia, cuando, 0.2, 1.8);
        tocarNota(frecuencia * 2, cuando, 0.04, 0.6); // brillo de campanita
      }
      cuando += corcheas * SEGUNDOS_POR_CORCHEA;
    }
    BAJOS.forEach((altura, compas) => {
      if (!altura) return;
      const inicioCompas = inicioSiguienteVuelta + compas * CORCHEAS_POR_COMPAS * SEGUNDOS_POR_CORCHEA;
      tocarNota(FRECUENCIAS[altura], inicioCompas, 0.09, 2.1);
    });
    inicioSiguienteVuelta = cuando;
    esperarSiguienteVuelta();
  }

  function esperarSiguienteVuelta() {
    clearTimeout(temporizador);
    const segundosRestantes = inicioSiguienteVuelta - contexto.currentTime - MARGEN_DE_AVISO;
    temporizador = setTimeout(programarVuelta, Math.max(0, segundosRestantes) * 1000);
  }

  function pausarSiNoSeVe() {
    if (!contexto) return;
    if (document.hidden) {
      clearTimeout(temporizador);
      contexto.suspend();
      return;
    }
    contexto.resume();
    esperarSiguienteVuelta();
  }

  // Debe llamarse desde un toque o clic: los navegadores no dejan sonar antes.
  function iniciar() {
    if (contexto) return;
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    contexto = new Contexto();
    salida = contexto.createGain();
    salida.gain.value = VOLUMEN;
    salida.connect(contexto.destination);
    inicioSiguienteVuelta = contexto.currentTime + 0.4;
    programarVuelta();
    document.addEventListener("visibilitychange", pausarSiNoSeVe);
  }

  // Devuelve true si la música queda sonando.
  function alternar() {
    sonando = !sonando;
    if (salida) salida.gain.setTargetAtTime(sonando ? VOLUMEN : 0, contexto.currentTime, 0.05);
    return sonando;
  }

  return { iniciar, alternar };
})();
