export const calendario = [
  {
    tipo: 'sobre',
    title: 'La carta',
    text: [
      'Quise hacerte este calendario para acompañarte de una manera especial durante estos días de diciembre. Cada detalle fue pensado en ti, en las cosas que te gustan y en lo mucho que deseo hacerte feliz.',
      'Aunque la distancia no me permita estar a tu lado todos los días, quiero que con cada pequeña sorpresa sientas un poquito de mi presencia y recuerdes cuánto te amo.',
      'Espero que disfrutes cada detalle tanto como yo disfruté preparándolo para ti. Porque regalarte sonrisas es una de mis maneras favoritas de amarte.'
    ].join('\n\n')
  },                         // 1
  {
    tipo: 'normal',
    image: 'fotos/reloj-juntos.jpeg',
    alt: 'Reloj con una foto de los dos en la pantalla.',
    text: [
      'Quizás parezca un pequeño detalle, pero me encanta que cada vez que miro la hora pueda vernos juntos. Es una manera de llevarte conmigo a todas partes, de recordar lo bonito que es tenerte en mi vida y de imaginar el día en que ya no tengamos que contar las horas para volver a abrazarnos.',
      'Mientras tanto, seguirás siendo mi pensamiento favorito a cualquier hora del día'
    ].join('\n\n')
  },                         // 2
  { tipo: 'luces' },         // 3
  { tipo: 'flor' },           // 4
  { tipo: 'voiceInbox', audio: 'fotos/nota-voz-casilla-5.mp4' }, // 5
  { tipo: 'audio', audio: 'fotos/nota-voz-casilla-6.mp4' }, // 6
  { tipo: 'vitrina' },        // 7
  {
    tipo: 'texto',
    text: 'Me encanta lo inteligente que eres y la capacidad que tienes para destacar en tu carrera. Eres una tesa, mi amor, y no importa qué tan difíciles se pongan las cosas, sé que tienes la inteligencia, la fuerza y la determinación para lograr todo lo que te propongas. Estoy muy orgulloso de ti y de la gran ingeniera que estás construyendo. ❤️'
  },                         // 8
  {
    tipo: 'constelacion',
    title: 'Bajo el mismo cielo',
    instruction: 'Conecta las estrellas y descubre el corazón que dibujé para ti.',
    figure: 'nuestro corazón',
    message: 'Entre tantas estrellas, mi corazón siempre encuentra el camino hacia ti. ❤️'
  },                         // 9
  { tipo: 'nieve' },          // 10
  {
    tipo: 'normal',
    image: 'fotos/casilla-11-cita-favorita.jpeg',
    alt: 'Los dos abrazados bajo una farola durante el paseo por el parque.',
    text: 'Cada vez que veo esta foto, vuelvo a mi cita favorita contigo. Me acuerdo de la vuelta en mi moto, de comer en McDonald’s, nuestro lugar favorito, y de lo bien que la pasamos hasta cuando nos perdimos un poquito. Si pudiera volver a esa noche, caminaría otra vez contigo por el parque y me quedaría un ratito más en ese abrazo. ❤️'
  },                         // 11
  {
    tipo: 'radio',
    songAudio: 'fotos/carla-morrison-compartir.mp3'
  },                         // 12
  {
    tipo: 'raspadita',
    title: '5 razones por las que te amo',
    instruction: 'Raspa cada recuadro dorado: las letras aparecerán poco a poco.',
    reasons: [
      'Tu inteligencia y la pasión con la que persigues tus sueños.',
      'La valentía y la fuerza con las que enfrentas los días difíciles.',
      'La ternura que tienes hasta en los detalles más pequeños.',
      'Cómo haces que la distancia se sienta un poquito más corta.',
      'Todas tus ocurrencias y las cosas que haces, porque siempre consigues divertirme y sacarme una sonrisa. ❤️'
    ]
  },                         // 13
  { tipo: 'voiceCall', audio: 'fotos/nota-voz-casilla-14.mp3' }, // 14
  {
    tipo: 'fechas',
    entries: [
      {
        date: '24 de agosto',
        title: 'Nuestra primera llamada',
        text: 'Ese día hablamos por llamada por primera vez y quedé encantado con vos. Cuando colgamos, ya tenía ganas de volver a escucharte.'
      },
      {
        date: '28 de agosto',
        title: 'La velocidad de la luz',
        text: 'Fue la primera canción que me dedicaste. Todavía me acuerdo de cómo me tocó el corazón escucharla y saber que habías pensado en mí.'
      },
      {
        date: '10 de octubre',
        title: 'Por fin, frente a frente',
        text: 'Ese día por fin nos vimos en persona. Fue uno de mis días favoritos. Después de tantas ganas de verte, qué bonito fue tener enfrente a la mujer que amo con todo mi corazón.'
      },
      {
        date: '31 de octubre',
        title: 'Un viaje para verte',
        text: 'Ya no aguantaba más las ganas de verte, así que decidí ir a verte en mi moto. El viaje fue largo y pesado, pero en cuanto te vi supe que cada kilómetro había valido la pena.'
      }
    ]
  },                         // 15
  {
    tipo: 'arbol',
    title: 'Un arbolito para los dos',
    instruction: 'Toca un adorno para colocarlo en el árbol.'
  },                         // 16
  {
    tipo: 'texto',
    text: 'Nuestro primer Día de Velitas, ese 7 de diciembre, fue maravilloso. A pesar de la distancia, disfruté muchísimo compartir esa noche con vos. Ojalá algún día podamos celebrarlo juntitos, encender nuestras velitas uno al lado del otro y pedir un deseo abrazados. ❤️'
  },                         // 17
  { tipo: 'musical', audio: 'fotos/el-mismo-sol.mp3' }, // 18
  {
    tipo: 'rompecabezas',
    instruction: 'Une las piezas para descubrir la foto que guardé para ti.',
    image: 'fotos/navidad-bajo-las-estrellas-cerati.png',
    alt: 'La foto escondida en el rompecabezas.',
    message: 'Cada recuerdo contigo se vuelve uno de mis favoritos. ❤️'
  },                         // 19
  {
    tipo: 'texto',
    text: [
      'Felices dos meses, mi Koalita. Me encanta pensar en lo mucho que hemos compartido en este poquito tiempo. A veces estoy haciendo cualquier cosa, me acuerdo de una de tus ocurrencias y termino sonriendo solo. Hasta cuando me pasa algo chiquito, me dan ganas de contártelo porque sé que con vos hasta la historia más simple puede terminar en risas.',
      'Nuestras llamadas del día a día se han vuelto uno de mis momentos favoritos. Me encanta saber cómo te fue, contarte lo que hice y reírnos de cualquier bobada. También disfruto esos ratitos en los que simplemente nos hacemos compañía. Escucharte me hace sentir cerquita de vos y, cuando colgamos, me quedo feliz de haber compartido otro pedacito del día contigo.',
      'Y pensar que muy pronto nos vamos a volver a ver me tiene emocionado. Ya me imagino abrazándote y quedándome ahí un buen rato, sin afán. Tengo ganas de caminar con vos, hablar de cualquier cosa y disfrutar el tiempo que vamos a tener juntos. Gracias por estos dos meses, mi amor. Me hace muy feliz estar con vos. Te amo mucho. ❤️'
    ].join('\n\n')
  },                         // 20
  {
    tipo: 'reflexion',
    title: 'Nuestra historia, desde tu corazón',
    prompt: 'Esta vez quiero escucharte a ti: ¿cómo has vivido nuestra relación, qué momentos guardas con más cariño y qué te gustaría que sigamos construyendo? Cuéntamelo con sinceridad y a tu manera.'
  },                         // 21
  { tipo: 'fuegos' },         // 22
  {
    tipo: 'valeCita',
    title: 'Entrada para una cita especial',
    detail: 'Una cita sorpresa, preparada con mucho amor y pensada solo para nosotros dos.',
    footer: 'PRESENTA TU PASE Y QUE EMPIECE LA MAGIA'
  },                         // 23
  { tipo: 'capsula' },        // 24
];
