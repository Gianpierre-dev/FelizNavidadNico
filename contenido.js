// Todo lo que se lee en la página está aquí. Edita este archivo y recarga.
// Dentro de un párrafo, \n es un salto de línea (un verso nuevo).

const CONTENIDO = {
  // Última línea: aparece al pie cuando ya abrió los adornos y los dos regalos.
  cierre: "Ya lo abriste todo.\nLo que falta te lo digo en persona.",

  // Un poema repartido en los cinco adornos, de arriba hacia abajo en el árbol.
  // Los versos largos se cortan en las pausas para que se lean bien en el celular.
  // "detalle" y "foto" son opcionales: borra la línea si no hacen falta.
  recuerdos: [
    {
      titulo: "Mi mayor regalo",
      foto: { archivo: "img/juntos-1.jpg", descripcion: "Los dos de noche en un parque; ella se tapa la cara con la mano" },
      parrafos: [
        "No busco regalos debajo de un árbol,\nsolo luzco el encanto\nque dejan tus labios;",
        "eres mi faro de luz\nen cualquier día nublado\ny tenerte conmigo\nes mi mayor regalo.",
      ],
    },
    {
      titulo: "Tu mirada",
      foto: { archivo: "img/juntos-2.jpg", descripcion: "Los dos al anochecer; ella se tapa la cara con la mano" },
      parrafos: [
        "Condenado a tu mirada,\nsolo una aurora boreal\ncompite con el destello mágico\nde tu aura real;",
        "contento de estar contigo\nen las buenas y aún más en las malas,\nhagas lo que hagas,\nsiempre estaré firme para apoyar.",
      ],
    },
    {
      titulo: "Un brindis sin final",
      foto: { archivo: "img/juntos-3.jpg", descripcion: "Los dos abrazados; ella se esconde detrás de una botella" },
      parrafos: [
        "Me encanta lo recíproco\ny lo lindo que se está formando,\nhoy un friki brindis\nsin fin y sin final\nfinamente se dará;",
        "honrado de estar invitado,\nhechizado, embobado, enamorado,\nsolo quiero decirte que te amo\ny esta noche en mi memoria quedará.",
      ],
    },
    {
      titulo: "Juntos",
      foto: { archivo: "img/juntos-4.jpg", descripcion: "Los dos muy de cerca, con las cabezas juntas" },
      parrafos: [
        "En esta Navidad nadie vio la edad\nni la novedad,\nsolo que estamos juntos\nen plena actividad:",
        "cinco meses pronto a tu lado\nse harán realidad.",
      ],
    },
    {
      titulo: "Un año nuevo a tu abrigo",
      foto: { archivo: "img/juntos-5.jpg", descripcion: "Los dos recostados; ella se tapa media cara con la mano" },
      parrafos: [
        "No sabes lo emocionado y alocado\nque me tienes por estar contigo,",
        "voy saliendo del lío\npara empezar un año nuevo\na tu abrigo.",
      ],
    },
  ],

  // Regalo rojo.
  carta: {
    titulo: "Feliz Navidad",
    detalle: "Una carta para ti",
    parrafos: [
      "Nico:",
      "Es nuestra primera Navidad,\ny todavía me cuesta creer que sea verdad:\nque entre tanta gente y tanta ciudad\nme tocara a mí tu claridad.",
      "Tú, que sabes tanto de pieles,\nexplícame por qué la mía\nse eriza cuando vienes.",
      "Dicen que la Navidad es para pedir;\nyo este año no tengo qué escribir:\nlo que quería llegó en julio\ny sigue aquí.",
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
