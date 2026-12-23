// Todo lo que se lee en la página está aquí. Edita este archivo y recarga.
// Los textos son versos por defecto: cámbialos por los tuyos cuando quieras.
// Dentro de un párrafo, \n es un salto de línea (un verso nuevo).

const CONTENIDO = {
  // Última línea: aparece al pie cuando ya abrió los adornos y los dos regalos.
  cierre: "Ya lo abriste todo.\nLo que falta te lo digo en persona.",

  // Un recuerdo por adorno, de arriba hacia abajo en el árbol.
  // "detalle" y "foto" son opcionales: borra la línea si no hacen falta.
  recuerdos: [
    {
      titulo: "La mano en la cara",
      foto: { archivo: "img/juntos-1.jpg", descripcion: "Los dos de noche en un parque; ella se tapa la cara con la mano" },
      parrafos: [
        "Te tapaste la cara con la mano,\ncomo si la belleza pudiera esconderse.",
        "Es el único error que te conozco:\ncreer que una mano alcanza.",
      ],
    },
    {
      titulo: "Otra vez no",
      foto: { archivo: "img/juntos-2.jpg", descripcion: "Los dos al anochecer; ella se tapa la cara con la mano" },
      parrafos: [
        "Dices que sales mal en las fotos.\nYo creo que las fotos salen mal contigo:",
        "ninguna cámara ha aprendido todavía\na mirarte como te miro yo.",
      ],
    },
    {
      titulo: "Detrás de una botella",
      foto: { archivo: "img/juntos-3.jpg", descripcion: "Los dos abrazados; ella se esconde detrás de una botella" },
      parrafos: [
        "Esta vez te escondiste tras una botella.\nAdmiro tu constancia.",
        "Yo también soy constante:\nsigo sonriendo cada vez que lo intentas.",
      ],
    },
    {
      titulo: "Tan cerca",
      foto: { archivo: "img/juntos-4.jpg", descripcion: "Los dos muy de cerca, con las cabezas juntas" },
      parrafos: [
        "De tan cerca no se ve casi nada:\nun ojo tuyo, un ojo mío, tu pelo en medio.",
        "Y sin embargo es la foto\nen la que mejor se nos entiende.",
      ],
    },
    {
      titulo: "Media cara",
      foto: { archivo: "img/juntos-5.jpg", descripcion: "Los dos recostados; ella se tapa media cara con la mano" },
      parrafos: [
        "Aquí solo escondiste la mitad.\nLo cuento como una victoria.",
        "A este paso, alguna Navidad\nme dejarás la foto entera.",
      ],
    },
  ],

  // Regalo rojo.
  carta: {
    titulo: "Feliz Navidad",
    detalle: "Una carta para ti",
    parrafos: [
      "Nico:",
      "Me pediste que no te regalara nada.\nObedecí a mi manera,\nque es la única manera\nen que sé obedecerte.",
      "No compré nada.\nLo comprado se envuelve, se abre y se olvida.\nEsto lo hice yo,\ncon el tiempo que no me sobraba.",
      "Dicen que la Navidad es para pedir.\nYo este año no pido nada:\nya llegaste.",
      "Feliz Navidad.",
      "Gian",
    ],
  },

  // Regalo verde.
  deseo: {
    titulo: "Mi deseo de Navidad",
    detalle: "Para el año que viene",
    foto: { archivo: "img/juntos-6.jpg", descripcion: "Los dos muy de cerca; él sonríe" },
    parrafos: [
      "No deseo un año perfecto:\nlos años perfectos no dejan nada que contar.",
      "Deseo uno contigo,\ncon tu mano tapando la cámara\ny la mía insistiendo.",
      "Y que la próxima Navidad\nnos encuentre igual que esta,\nsolo que con más fotos\nen las que te escondas de mí.",
    ],
  },
};
