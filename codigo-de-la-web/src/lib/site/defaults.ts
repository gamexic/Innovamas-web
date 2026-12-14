import type {
  SiteContent,
  SiteCycle,
  SiteModality,
  SiteSchedule,
} from "./schema";

/**
 * Contenido inicial de la web pública: es la web de julio de 2026 (el zip
 * INNOVAMASCORP.zip que mandó Dirección el 13 de diciembre), copiada tal cual.
 * Se usa mientras nadie haya guardado cambios desde «Página web», si lo
 * guardado es de la web anterior o si la base no responde.
 */

const CDN = "https://res.cloudinary.com/dqgcraerm/image/upload";

const BANNER_SEMIANUAL_SM = `${CDN}/v1784221535/WhatsApp_Image_2026-07-16_at_12.01.42_rjnxl7.jpg`;
const BANNER_SEMIANUAL_UNFV = `${CDN}/v1784221535/WhatsApp_Image_2026-07-16_at_12.01.42_1_dwfjon.jpg`;
const BANNER_REPASO = `${CDN}/v1784221535/WhatsApp_Image_2026-07-16_at_12.01.42_2_eu2drf.jpg`;
const BANNER_ESCOLAR = `${CDN}/v1773013258/SM-ESCOLAR.jpg_igvzdv.webp`;

const morning = (time = "8:00 a.m. a 2:00 p.m."): SiteSchedule => ({
  id: "manana",
  label: "Mañana",
  time,
});
const afternoon: SiteSchedule = {
  id: "tarde",
  label: "Tarde",
  time: "4:00 p.m. a 9:30 p.m.",
};

const modality = (
  schedules: SiteSchedule[],
  days = "Lunes a Sábado",
  benefits: string[] = [],
): SiteModality => ({
  enabled: true,
  days,
  schedules,
  benefits,
  priceImageUrl: "",
});

const SEMIANUAL_FOR_WHO =
  "Estudiantes que desean fortalecer sus conocimientos académicos y prepararse de manera adecuada para el proceso de admisión universitaria. A lo largo del ciclo, los estudiantes podrán reforzar las principales áreas de estudio y desarrollar habilidades que les permitan mejorar su rendimiento y afrontar con mayor confianza el examen de admisión.";
const ESCOLAR_FOR_WHO =
  "Estudiantes de secundaria, con el objetivo de reforzar lo aprendido y obtengan un buen nivel académico para el desarrollo del año escolar.";

function cycle(
  partial: Pick<SiteCycle, "id" | "slug" | "name" | "bannerUrl" | "forWho" | "methodology" | "presencial" | "virtual"> &
    Partial<SiteCycle>,
): SiteCycle {
  return {
    type: "cycle",
    tag: "",
    visible: true,
    subtitle: "Ciclo académico",
    startDate: "03 de Agosto",
    endDate: "23 de Diciembre",
    duration: "25 semanas",
    sideMediaUrl: "",
    ...partial,
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  schemaVersion: 2,

  contact: {
    phone: "919 676 084",
    whatsapp: "51919676084",
    whatsappMessage: "",
    email: "",
    address: "Av. Uruguay 351, Cercado de Lima, Lima",
    hoursDays: "Lunes a Sábado",
    hoursTime: "8:00 am - 4:00 pm",
  },
  social: {
    facebook: "https://www.facebook.com/innovamasacademia",
    instagram: "https://www.instagram.com/innovamasacademia",
    tiktok: "https://www.tiktok.com/@innovamasacademia",
  },
  header: {
    slogan: "¡Tu ingreso es nuestro objetivo!",
    logoUrl:
      "https://res.cloudinary.com/df1nikb5s/image/upload/v1764537761/BANNER_VILLA_2026_VERANO_3_rlxatv.webp",
    enrollLabel: "Matrícula 2026",
    enrollShortLabel: "Matrícula",
    enrollLink: "contacto",
  },
  floating: {
    showPhone: true,
    showWhatsapp: true,
  },
  footer: {
    logoUrl: `${CDN}/v1764606874/BANNER_VILLA_2026_VERANO_5_1_zwbrif.webp`,
    title: "Tu Ingreso es",
    titleHighlight: "Nuestro Objetivo",
    text: "Somos especialistas en San Marcos y Villarreal. Únete a la academia que garantiza tu preparación con exigencia y calidad humana.",
    leftBadgeTitle: "Excelencia",
    leftBadgeText: "Académica",
    rightBadgeTitle: "Especialistas",
    rightBadgeText: "San Marcos / Villa",
    formTitle: "Escríbenos ahora",
    formButton: "Solicitar Información",
    hoursDays: "Lunes - Sábado",
    hoursTime: "8:00 AM - 4:00 PM",
    hoursNote: "¡Te esperamos!",
    copyright: "© 2026 Academia Innovamas. Todos los derechos reservados.",
  },
  seo: {
    title: "Innovamas | Tu ingreso es nuestro objetivo",
    description:
      "Academia especializada en preparación para San Marcos (UNMSM) y Villarreal (UNFV), presencial en Lima y virtual para todo el Perú.",
  },

  home: {
    // La web de julio empieza en la tercera foto; aquí ya va primera.
    slides: [
      { id: "hero-semianual", mediaUrl: BANNER_SEMIANUAL_SM, mobileMediaUrl: "", alt: "Semianual San Marcos", link: "", visible: true },
      { id: "hero-escolar", mediaUrl: BANNER_ESCOLAR, mobileMediaUrl: "", alt: "Escolar San Marcos", link: "", visible: true },
      { id: "hero-repaso", mediaUrl: BANNER_REPASO, mobileMediaUrl: "", alt: "Repaso Intensivo San Marcos", link: "", visible: true },
      { id: "hero-villarreal", mediaUrl: BANNER_SEMIANUAL_UNFV, mobileMediaUrl: "", alt: "Semianual Villarreal", link: "", visible: true },
    ],
    ticker: [
      { id: "aviso-inicios", text: "Nuevos Inicios 2027", color: "turquesa", visible: true },
      { id: "aviso-vacantes", text: "Vacantes Limitadas", color: "rosado", visible: true },
      { id: "aviso-clases", text: "Inicio de Clases: 03 de Agosto", color: "amarillo", visible: true },
    ],
    about: {
      label: "Sobre la Institución",
      stats: [
        { id: "ingresantes", value: "+1mil", label: "Ingresantes" },
        { id: "anios", value: "+10", label: "Años Preparando" },
        { id: "docentes", value: "60", label: "Docentes Expertos" },
        { id: "ingreso", value: "90%", label: "Ingreso Asegurado" },
      ],
      text: [
        "Con una destacada trayectoria académica y cultural formando estudiantes con un alto nivel, somos tu garantía de ingreso seguro a las más importantes universidades del país.",
        "La *academia Innovamas* te brinda la mejor plana docente, que desarrolla de la manera más dinámica todos los temas del prospecto de admisión, además, tenemos materiales A1 con el contenido más actualizado y preguntas FIJAS, para que practiques al máximo.",
        "Los indicadores contundentes de esta exitosa forma de trabajo son nuestros continuos ingresos masivos a la Universidad Nacional Mayor de San Marcos (UNMSM) y otras universidades como la Universidad Nacional Federico Villarreal (UNFV).",
      ].join("\n\n"),
      highlight:
        "En la actualidad contamos con la modalidad presencial en nuestras sedes y modalidad virtual a través de nuestra moderna plataforma para estudiantes.",
      linkLabel: "Leer más sobre nosotros",
    },
    guarantee: {
      mediaUrl: `${CDN}/v1764649822/Captura_de_pantalla_2025-12-01_232823_zktz9d.webp`,
      badge: "Garantía Total",
      title: "Tu ingreso",
      highlight: "Asegurado",
      text: "Somos la academia con mayor porcentaje de ingresantes a San Marcos y Villarreal.",
      buttonLabel: "Ver ciclos 2026",
      buttonLink: "ciclos",
    },
    pillars: {
      title: "Nuestros Pilares",
      items: [
        { id: "excelencia", icon: "award", title: "Excelencia\nAcadémica", text: "Formación de alto nivel para alcanzar tus metas universitarias con rigurosidad y disciplina." },
        { id: "integral", icon: "layers", title: "Preparación\nIntegral", text: "Habilidades y conocimientos clave para una transición universitaria exitosa y duradera." },
        { id: "equipo", icon: "users", title: "Educación\nen Equipo", text: "Trabajamos junto a los padres para apoyar el crecimiento académico y personal de cada estudiante." },
      ],
    },
    offer: {
      title: "¿Qué te ofrecemos?",
      mediaUrl: `${CDN}/v1764565000/Captura_de_pantalla_2025-11-30_235526-removebg-preview_zwv9qz.png`,
      items: [
        { id: "docentes", text: "Docentes\ncalificados" },
        { id: "asesoria", text: "Asesoría\npsico\npedagógica" },
        { id: "material", text: "Material\ndidáctico" },
        { id: "simulacros", text: "Simulacros\ntipo examen" },
      ],
    },
    testimonials: {
      badge: "Nuestros Cachimbos",
      title: "Historias de",
      highlight: "Éxito",
      text: "El esfuerzo y la dedicación siempre tienen recompensa. Conoce los testimonios de quienes confiaron en nuestra academia y hoy son universitarios.",
      items: [
        { id: "alvaro", name: "Alvaro Castañeda", career: "Adm. Pública - UNFV", quote: "¡Lograr el 1er Puesto no fue suerte! Fue gracias a la exigencia diaria de Innovamas. Los simulacros tipo admisión fueron claves para medir mi tiempo y asegurar el máximo puntaje.", photoUrl: `${CDN}/v1764645673/Captura_de_pantalla_2025-12-01_222050_zwfl7c.webp`, stars: 5, color: "dorado", visible: true },
        { id: "vanessa", name: "Vanessa Espinoza", career: "Medicina - UNFV", quote: "Ingresar a Medicina requiere mucha disciplina. Agradezco a la academia por los seminarios especializados de Biología y Anatomía que marcaron la diferencia en mi examen.", photoUrl: `${CDN}/v1764645629/Captura_de_pantalla_2025-12-01_221740_aoislb.webp`, stars: 5, color: "turquesa", visible: true },
        { id: "patrick", name: "Patrick Guadalupe", career: "Medicina - UNFV", quote: "La metodología es directa y efectiva. Me enseñaron a resolver preguntas complejas de ciencias en menos tiempo, lo cual es vital para asegurar una vacante en Medicina.", photoUrl: `${CDN}/v1764645630/Captura_de_pantalla_2025-12-01_221727_f6tjpo.webp`, stars: 5, color: "azul", visible: true },
        { id: "angie", name: "Angie Gonzalo", career: "Medicina - UNFV", quote: "El apoyo emocional y académico que recibí fue único. Nunca me dejaron sola en mi proceso y los materiales de estudio siempre estuvieron actualizados con las últimas fijas.", photoUrl: `${CDN}/v1764645630/Captura_de_pantalla_2025-12-01_221707_dohv75.webp`, stars: 5, color: "verde", visible: true },
        { id: "elizabeth", name: "Elizabeth Medina", career: "Medicina - UNFV", quote: "Siempre soñé con ser doctora y gracias a Innovamas lo logré. La plana docente es de primer nivel y te exigen al máximo para que el día del examen nada te sorprenda.", photoUrl: `${CDN}/v1764645361/Captura_de_pantalla_2025-12-01_221506_a8qop7.webp`, stars: 5, color: "rosado", visible: true },
        { id: "sharon", name: "Sharon Argomeda", career: "Medicina - UNMSM", quote: "San Marcos exige lo mejor y aquí encontré la preparación perfecta. Los repasos intensivos y el nivel de las preguntas DECO fueron fundamentales para mi ingreso a la Decana.", photoUrl: `${CDN}/v1764645406/Captura_de_pantalla_2025-12-01_221625_nvotnp.webp`, stars: 5, color: "rojo", visible: true },
        { id: "bruno", name: "Bruno Bustos", career: "Ingeniería - UNMSM", quote: "Desde el primer día sentí el compromiso de la academia con nuestra preparación. Las clases fueron dinámicas, siempre tuve apoyo para resolver mis dudas.", photoUrl: `${CDN}/v1764645355/Captura_de_pantalla_2025-12-01_100927_st6gao.webp`, stars: 5, color: "naranja-intenso", visible: true },
        { id: "steicy", name: "Steicy", career: "Odontología - UNFV", quote: "Ingresar a la universidad no es fácil, pero con la academia sentí que tenía una guía clara. Me brindaron un plan de estudio bien estructurado y motivación constante.", photoUrl: `${CDN}/v1764645354/Captura_de_pantalla_2025-12-01_101021_rysb7w.webp`, stars: 5, color: "naranja", visible: true },
        { id: "ana-lucia", name: "Ana Lucía", career: "Odontología - UNFV", quote: "Estoy muy agradecida con la academia porque me brindó todas las herramientas para lograr mi ingreso. Los materiales son muy completos y los simulacros ayudaron mucho.", photoUrl: `${CDN}/v1764645354/Captura_de_pantalla_2025-12-01_101042_je2nya.webp`, stars: 5, color: "naranja", visible: true },
      ],
    },
  },

  cyclesPage: {
    title: "Nuestros Ciclos",
    text: "Elige tu camino hacia la universidad. Preparación exclusiva y especializada.",
  },
  universities: [
    {
      id: "unmsm",
      name: "San Marcos",
      formName: "San Marcos (UNMSM)",
      menuFirst: "sm-repaso",
      color: "#D32F2F",
      visible: true,
      items: [
        cycle({
          id: "sm-semestral",
          slug: "semianual-san-marcos",
          name: "Semianual San Marcos",
          tag: "Popular",
          bannerUrl: BANNER_SEMIANUAL_SM,
          forWho: SEMIANUAL_FOR_WHO,
          methodology: "Nivelación y base",
          presencial: modality([morning()]),
          virtual: modality([morning(), afternoon]),
        }),
        cycle({
          id: "sm-repaso",
          slug: "repaso-intensivo-san-marcos",
          name: "Repaso Intensivo San Marcos",
          tag: "Intensivo",
          bannerUrl: BANNER_REPASO,
          forWho:
            "Estudiantes con base teórica que buscan perfeccionar su técnica de examen y velocidad de resolución.",
          methodology: "100% práctica DECO",
          endDate: "Septiembre",
          duration: "4 semanas",
          presencial: modality([morning("8:00 a.m. a 9:30 p.m.")], "Lunes a Sábado", [
            "Acceso a biblioteca física",
            "Asesoría personalizada en aula",
            "Simulacros tipo examen impresos",
            "Ambiente de estudio exclusivo",
            "Las clases de 4pm-9:30pm son en vivo por zoom",
          ]),
          virtual: modality([morning("8:00 a.m. a 9:30 p.m.")]),
        }),
        {
          type: "group",
          id: "escolar-san-marcos",
          name: "Escolar San Marcos",
          subtitle: "Sabatino e Interdiario",
          tag: "Nuevo",
          visible: true,
          cycles: [
            cycle({
              id: "sm-escolar-sabatino",
              slug: "escolar-sabatino",
              name: "Escolar Sabatino",
              bannerUrl: BANNER_ESCOLAR,
              forWho: ESCOLAR_FOR_WHO,
              methodology: "Base pre-universitaria",
              duration: "38 semanas",
              presencial: modality([morning()], "Sábado"),
              virtual: modality([morning()], "Sábado"),
            }),
            cycle({
              id: "sm-escolar-interdiario",
              slug: "escolar-interdiario",
              name: "Escolar Interdiario",
              bannerUrl: BANNER_ESCOLAR,
              forWho: ESCOLAR_FOR_WHO,
              methodology: "Base pre-universitaria",
              duration: "38 semanas",
              presencial: modality([morning()], "Lunes, Miércoles y Viernes"),
              virtual: modality([morning(), afternoon], "Lunes, Miércoles y Viernes"),
            }),
          ],
        },
      ],
    },
    {
      id: "unfv",
      name: "Villarreal",
      formName: "Villarreal (UNFV)",
      menuFirst: "",
      color: "#EF6C00",
      visible: true,
      items: [
        cycle({
          id: "unfv-semestral",
          slug: "semianual-villarreal",
          name: "Semianual Villarreal",
          tag: "Popular",
          bannerUrl: BANNER_SEMIANUAL_UNFV,
          forWho: SEMIANUAL_FOR_WHO,
          methodology: "Nivelación y base",
          presencial: modality([morning()]),
          virtual: modality([morning(), afternoon]),
        }),
      ],
    },
  ],
  cycleCommon: {
    sideMediaUrl: `${CDN}/v1764649820/Captura_de_pantalla_2025-12-01_232846_megxlf.webp`,
    sideLabel: "Matrícula 2026",
    sideTitle: "Horario de clase",
    premiumTitle: "Beneficios",
    premiumHighlight: "Premium",
    premium: [
      { id: "tutor", icon: "user-check", title: "Tutor por Aula", text: "Seguimiento personalizado y permanente de tu avance académico." },
      { id: "simulacros", icon: "clipboard-check", title: "Simulacros Semanales", text: "Evaluaciones tipo examen de admisión para medir tu progreso real." },
      { id: "compendios", icon: "book-open", title: "Compendios Académicos", text: "Material teórico y práctico desarrollado exclusivamente para el ciclo." },
      { id: "evaluaciones", icon: "zap", title: "Evaluaciones Diarias", text: "Pruebas interactivas (Quizizz) para reforzar lo aprendido en cada sesión." },
      { id: "grabadas", icon: "play", title: "Clases Grabadas", text: "Acceso 24/7 a la videoteca con todas las sesiones del ciclo." },
      { id: "seminarios", icon: "clock", title: "Seminarios Extra", text: "Refuerzo académico en horarios adicionales fuera del turno regular." },
      { id: "psicopedagogico", icon: "brain", title: "Soporte Psicopedagógico", text: "Acompañamiento emocional y estrategias de estudio efectivas." },
      { id: "vocacional", icon: "compass", title: "Test Vocacional", text: "Orientación profesional para asegurar tu elección de carrera." },
      { id: "docentes", icon: "award", title: "Docentes Expertos", text: "Plana docente con amplia experiencia académica y didáctica." },
      { id: "notas", icon: "chart", title: "Informe de Notas", text: "Reporte detallado de asistencia diaria y rendimiento académico." },
    ],
    modalitiesTitle: "Modalidades",
    presencialTitle: "Presencial",
    presencialSubtitle: "Experiencia completa en campus",
    presencialBenefitsTitle: "Beneficios Exclusivos",
    presencialBenefits: [
      "Acceso a biblioteca física",
      "Asesoría personalizada en aula",
      "Simulacros tipo examen impresos",
      "Ambiente de estudio exclusivo",
    ],
    virtualTitle: "Virtual",
    virtualSubtitle: "Clases en vivo HD desde casa",
    virtualBenefitsTitle: "Beneficios Digitales",
    virtualBenefits: [
      "Clases grabadas en Full HD",
      "Plataforma disponible 24/7",
      "Simulacros virtuales con ranking",
      "Material digital descargable",
    ],
    enrollButton: "Matricúlate Ahora",
    ctaTitle: "¿Estás listo para alcanzar tu vacante?",
    ctaButton: "Solicitar Matrícula",
  },

  about: {
    title: "Nosotros",
    text: "Formando líderes para el futuro del Perú con exigencia y calidad humana.",
    historyLabel: "Nuestra Esencia",
    historyTitle: "Nuestra Historia",
    historyText: [
      "La Academia Innovamas nació con el propósito firme de elevar el nivel educativo preuniversitario en Lima. Desde nuestros inicios, hemos mantenido un compromiso inquebrantable con la excelencia académica.",
      "Inspirados en la rigurosidad de instituciones como Villareal y San Marcos, desarrollamos una metodología propia que combina teoría profunda con práctica intensiva, permitiendo a miles de estudiantes alcanzar sus sueños.",
    ].join("\n\n"),
    historyMediaUrl: `${CDN}/v1764646556/Captura_de_pantalla_2025-12-01_223525_li4jid.webp`,
    mission:
      "Brindar una formación preuniversitaria integral y de alta exigencia académica, potenciando las capacidades intelectuales y personales de nuestros estudiantes para asegurar su ingreso a las mejores universidades del país.",
    vision:
      "Ser reconocidos como la academia líder en innovación educativa y resultados en Lima, formando no solo ingresantes, sino futuros profesionales comprometidos con el desarrollo de la sociedad.",
    values: [
      "Disciplina y Constancia",
      "Excelencia Académica",
      "Innovación Continua",
      "Integridad",
    ],
    benefitsTitle: "Beneficios",
    benefitsHighlight: "Académicos",
    benefits: [
      { id: "experiencia", icon: "award", bigText: "+10", smallText: "Años", title: "Experiencia académica", text: "Más de 10 años de brillante trayectoria académica y cultural formando estudiantes con un alto nivel." },
      { id: "docentes", icon: "users", bigText: "", smallText: "", title: "Docentes calificados", text: "Docentes especializados con una innovadora y amplia experiencia en la enseñanza preuniversitaria." },
      { id: "acompanamiento", icon: "check-circle", bigText: "", smallText: "", title: "Acompañamiento psicopedagógico", text: "Orientación al estudiante en la elección de su carrera, contemplando su disposición y aptitudes." },
      { id: "material", icon: "book-open", bigText: "", smallText: "", title: "Material didáctico", text: "Otorgamos material de enseñanza virtual compuesto por resumen teórico y práctica dirigida según la programación curricular." },
      { id: "seminarios", icon: "presentation", bigText: "", smallText: "", title: "Seminarios", text: "Nuestra plana docente desarrolla temas complementarios y de profundización de todos los cursos con los últimos avances." },
      { id: "biblioteca", icon: "library", bigText: "", smallText: "", title: "Biblioteca", text: "Espacio dedicado a nuestros estudiantes con el objetivo de que puedan complementar sus conocimientos con bibliografía selecta." },
    ],
  },

  campusesPage: {
    title: "Nuestras Sedes",
    text: "Encuentra la sede más cercana a ti. Presencial en Lima y Virtual para todo el Perú.",
    chipPresencial: "Presencial en Lima Metropolitana",
    chipVirtual: "Virtual en todo el Perú",
  },
  campuses: [
    {
      id: "centro-de-lima",
      name: "Centro de Lima",
      address: "Avenida Uruguay 351, Lima, Perú",
      mapQuery: "Av. Uruguay 351, Lima 15001",
      phone: "919 676 084",
      web: "innovamascorp.com",
      badge: "Sede Oficial",
      mediaUrl: `${CDN}/v1764604912/Captura_de_pantalla_2025-12-01_110108_luhzze.webp`,
      visible: true,
    },
    {
      id: "comas",
      name: "Comas",
      address: "Av. Túpac Amaru 390, Comas",
      mapQuery: "",
      phone: "919 676 084",
      web: "innovamascorp.com",
      badge: "Sede Oficial",
      mediaUrl: `${CDN}/v1765854776/Gemini_Generated_Image_hf5hj9hf5hj9hf5h_omdr1m.jpg`,
      visible: true,
    },
    {
      id: "san-juan-de-lurigancho",
      name: "San Juan de Lurigancho",
      address: "IE FE Y ALEGRIA N°5",
      mapQuery: "IE Fe y Alegría N°5, San Juan de Lurigancho",
      phone: "919 676 084",
      web: "innovamascorp.com",
      badge: "Sede Oficial",
      mediaUrl: `${CDN}/v1765854367/FyA-7-1024x565_aakekd.webp`,
      visible: true,
    },
  ],

  resources: {
    title: "Clases Gratuitas",
    text: "Descubre nuestra metodología. Accede a nuestras clases modelo exclusivas alojadas en Instagram.",
    libraryTitle: "Videoteca",
    libraryHighlight: "Académica",
    libraryText:
      "Esto es un poco de lo que puedes obtener al acceder. Hemos seleccionado estas clases modelo de nuestros ciclos para que puedas repasar desde donde estés.",
    videos: [
      { id: "planteo", category: "Matemáticas", subject: "Raz. Matemático", topic: "Planteo de Ecuaciones", teacher: "Plana de Matemáticas", url: "https://www.instagram.com/reel/Csq5lu0MV1C/?igsh=eG92N2UwbGxjNGlp", color: "naranja", visible: true },
      { id: "cronometria", category: "Matemáticas", subject: "Raz. Matemático", topic: "Cronometría y Relojes", teacher: "Plana de Matemáticas", url: "https://www.instagram.com/reel/CwVdyqbM-D3/?igsh=MTh6b2gzcW43NGptOA==", color: "dorado", visible: true },
      { id: "productos", category: "Matemáticas", subject: "Álgebra", topic: "Productos Notables", teacher: "Plana de Matemáticas", url: "https://www.instagram.com/reel/Cva5vm6AxNk/?igsh=Ymg3ZDB2dGx3ajVj", color: "azul", visible: true },
      { id: "funciones", category: "Matemáticas", subject: "Álgebra", topic: "Funciones y Gráficas", teacher: "Plana de Matemáticas", url: "https://www.instagram.com/reel/CzAicbaM5Uo/?igsh=amt4NHNvNXc1bDB6", color: "celeste", visible: true },
      { id: "cinematica", category: "Ciencias", subject: "Física", topic: "Cinemática (MRUV)", teacher: "Plana de Ciencias", url: "https://www.instagram.com/reel/CvlgeZxACOI/?igsh=MWcwbDI3eGY2NnNuZA==", color: "verde", visible: true },
      { id: "estequiometria", category: "Ciencias", subject: "Química", topic: "Estequiometría", teacher: "Plana de Ciencias", url: "https://www.instagram.com/reel/Cv2yU1OgyN7/?igsh=eDgzejZnMXBoM2F5", color: "turquesa", visible: true },
    ],
    bannerBadge: "Metodología Integral",
    bannerTitle: "Mucho más que",
    bannerHighlight: "Clases en Vivo",
    bannerText:
      "Al matricularte en Innovamas, disfrutas de un *Sistema de Preparación Completo*. Te brindamos todas las herramientas necesarias para potenciar tu estudio y garantizar tu aprendizaje dentro y fuera del aula.",
    bannerButton: "Ver Ciclos Disponibles",
    features: [
      { id: "simulacros", icon: "trophy", title: "Simulacros", text: "Evaluaciones constantes tipo examen de admisión." },
      { id: "grabadas", icon: "clock", title: "Clases Grabadas", text: "Acceso a las grabaciones para repasar cuando quieras." },
      { id: "seguimiento", icon: "check-circle", title: "Seguimiento", text: "Tutores que monitorean tu avance académico." },
      { id: "material", icon: "file-text", title: "Material PDF", text: "Descarga diapositivas, boletines y prácticas." },
    ],
    ctaTitle: "¿Quieres acceso a todas las clases completas?",
    ctaButton: "Matricularme Ahora",
  },

  contactPage: {
    title: "Contáctanos",
    text: "Estamos listos para resolver tus dudas y ayudarte en tu proceso de matrícula.",
    cardTitle: "Sede Central",
    cardSubtitle: "Lima Centro",
    phoneNote: "Consultas académicas",
    formTitle: "Envíanos un mensaje",
    formButton: "Enviar Mensaje",
  },
};
