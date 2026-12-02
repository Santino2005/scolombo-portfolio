export type Category = "Work" | "Teaching" | "University" | "Hackathon" | "Challenge" | "Project" | "Thesis project" | "Education";

export type TimelineItem = {
  date: string;
  title: string;
  category: Category;
  description: string;
  /** Spanish version of the text fields. */
  es?: { date: string; title: string; description: string };
};

/** Most recent first, by start date. */
export const timelineItems: TimelineItem[] = [
  {
    date: "Nov 2026",
    title: "QuantumJam 2026 · ITBA",
    category: "Hackathon",
    description:
      "Qiskit Fall Fest hackathon. With a team of four, computed the energy curve of a stretched H₄ chain with VQE and beat the classical CCSD method where it breaks down.",
    es: {
      date: "Nov 2026",
      title: "QuantumJam 2026 · ITBA",
      description:
        "Hackathon del Qiskit Fall Fest. En un equipo de cuatro, calculamos la curva de energía de una cadena H₄ estirada con VQE y le ganamos al método clásico CCSD justo donde se rompe.",
    },
  },
  {
    date: "Nov 2026",
    title: "HackAI 2026 · AUREA",
    category: "Hackathon",
    description:
      "Universidad Austral's AI hackathon. A layer over SIU Guaraní and Moodle that keeps campus access in sync with academic records and removes manual work from the Student Office.",
    es: {
      date: "Nov 2026",
      title: "HackAI 2026 · AUREA",
      description:
        "La hackathon de IA de la Universidad Austral. Una capa sobre SIU Guaraní y Moodle que mantiene el acceso al campus virtual sincronizado con los registros académicos y le saca trabajo manual a la Oficina de Alumnos.",
    },
  },
  {
    date: "Sep 2026 – Present",
    title: "CityPooling · Full-Stack Developer",
    category: "Work",
    description:
      "Carpooling platform for daily commutes and company trips. Development of the Flutter web and mobile app and the Firebase backend for bookings, payments and notifications.",
    es: {
      date: "Sep 2026 – Actualidad",
      title: "CityPooling · Desarrollador full stack",
      description:
        "Plataforma de carpooling para viajes diarios y viajes de empresa. Desarrollo de la app web y mobile en Flutter y del backend en Firebase para reservas, pagos y notificaciones.",
    },
  },
  {
    date: "Aug – Dec 2026",
    title: "Computer Vision coursework",
    category: "University",
    description:
      "Five projects for the Computer Vision course: gaze tracking, shape classification, metric localization with a homography, a custom YOLOv8 detector, and reading a chess position from a photo.",
    es: {
      date: "Ago – Dic 2026",
      title: "TPs de Visión Artificial",
      description:
        "Cinco proyectos para la materia Visión Artificial: seguimiento de la mirada, clasificación de formas, localización métrica con una homografía, un detector YOLOv8 propio y la lectura de una posición de ajedrez desde una foto.",
    },
  },
  {
    date: "Aug – Nov 2026",
    title: "PrintScript & Snippet Searcher",
    category: "University",
    description:
      "Software Engineering course: an interpreter for a small typed language (lexer, parser, interpreter, formatter and linter) and the distributed platform of microservices that runs, formats and lints its snippets.",
    es: {
      date: "Ago – Nov 2026",
      title: "PrintScript y Snippet Searcher",
      description:
        "Materia Ingeniería de Software: un intérprete para un lenguaje tipado chico (lexer, parser, intérprete, formatter y linter) y la plataforma distribuida de microservicios que ejecuta, formatea y lintea sus snippets.",
    },
  },
  {
    date: "Aug 2026",
    title: "Midnight Hackathon · Vinchi",
    category: "Hackathon",
    description:
      "Private payments with advanced yield on Midnight, a data-protection blockchain: Compact smart contracts and zero-knowledge proofs keep amounts and recipients off the public ledger.",
    es: {
      date: "Ago 2026",
      title: "Midnight Hackathon · Vinchi",
      description:
        "Pagos privados con rendimiento adelantado sobre Midnight, una blockchain de protección de datos: contratos inteligentes en Compact y pruebas de conocimiento cero mantienen los montos y los destinatarios fuera del ledger público.",
    },
  },
  {
    date: "May 2026",
    title: "Tu tiempo, tu Mundial · Segundos FC",
    category: "Hackathon",
    description:
      "Universidad Austral hackathon. A recommender that ranks every 2026 World Cup group-stage match for each person, with AI-adjusted weights.",
    es: {
      date: "May 2026",
      title: "Tu tiempo, tu Mundial · Segundos FC",
      description:
        "Hackathon de la Universidad Austral. Un recomendador que rankea cada partido de la fase de grupos del Mundial 2026 para cada persona, con pesos ajustados por IA.",
    },
  },
  {
    date: "May 2026",
    title: "GenoPass PRO · Geno Insights",
    category: "Challenge",
    description:
      "Hiring challenge: a visitor access-control system with webcam check-in, QR badges, checkout scanning and Excel audit exports, backed by a tested Spring Boot API.",
    es: {
      date: "May 2026",
      title: "GenoPass PRO · Geno Insights",
      description:
        "Desafío técnico de selección: un sistema de control de acceso de visitantes con registro por webcam, credenciales QR, escaneo a la salida y exportaciones de auditoría a Excel, sobre una API en Spring Boot con tests.",
    },
  },
  {
    date: "Mar – Dec 2026",
    title: "Bravito · Full-Stack Developer",
    category: "Work",
    description:
      "Vocational guidance platform built with a team of six, co-leading the product. Decisions on infrastructure, architecture and team management, career and university search with real data, and LLM features with tool calling and grounding.",
    es: {
      date: "Mar – Dic 2026",
      title: "Bravito · Desarrollador full stack",
      description:
        "Plataforma de orientación vocacional desarrollada en un equipo de seis, co-liderando el producto. Decisiones de infraestructura, arquitectura y gestión del equipo, búsqueda de carreras y universidades con datos reales, y funcionalidades con LLM con tool calling y grounding.",
    },
  },
  {
    date: "Mar 2026 – Present",
    title: "Teaching Assistant · Calculus III (Análisis Matemático III)",
    category: "Teaching",
    description:
      "Universidad Austral. Practical classes, guiding students through advanced problem solving, and support with teaching activities and grading criteria.",
    es: {
      date: "Mar 2026 – Actualidad",
      title: "Ayudante de cátedra · Análisis Matemático III",
      description:
        "Universidad Austral. Clases prácticas, acompañamiento a los alumnos en la resolución de problemas avanzados y apoyo en las actividades docentes y los criterios de corrección.",
    },
  },
  {
    date: "Oct 2025",
    title: "Email Service · Sirius",
    category: "Challenge",
    description:
      "Hiring challenge: a REST API that sends email through SparkPost and fails over to SendGrid, with Auth0 role-based security and Docker.",
    es: {
      date: "Oct 2025",
      title: "Servicio de email · Sirius",
      description:
        "Desafío técnico de selección: una API REST que envía emails por SparkPost y pasa a SendGrid si falla, con seguridad basada en roles con Auth0 y Docker.",
    },
  },
  {
    date: "Aug – Dec 2025",
    title: "ZeroDebt",
    category: "Project",
    description:
      "Android app for shared expenses: everyone logs what they paid and the app works out the fewest transfers that settle the group. Kotlin and Jetpack Compose.",
    es: {
      date: "Ago – Dic 2025",
      title: "ZeroDebt",
      description:
        "App Android para gastos compartidos: cada uno carga lo que pagó y la app calcula la menor cantidad de transferencias para saldar las cuentas del grupo. Kotlin y Jetpack Compose.",
    },
  },
  {
    date: "Aug – Dec 2025",
    title: "Tome",
    category: "Thesis project",
    description:
      "Built for Jorge López Bauer's thesis project: personal and public libraries, bulk CSV imports and book clubs, with a Kotlin + Spring Boot backend and a Next.js front end.",
    es: {
      date: "Ago – Dic 2025",
      title: "Tome",
      description:
        "Hecho para el proyecto de tesis de Jorge López Bauer: bibliotecas personales y públicas, carga masiva desde CSV y clubes de lectura, con un backend en Kotlin + Spring Boot y un frontend en Next.js.",
    },
  },
  {
    date: "May – Jun 2025",
    title: "Baby-IO",
    category: "University",
    description:
      "Digital Electronics project: an Arduino reads sound, movement and temperature and pushes the baby's state live to a phone app over MQTT and WebSockets.",
    es: {
      date: "May – Jun 2025",
      title: "Baby-IO",
      description:
        "Proyecto de Electrónica Digital: un Arduino lee sonido, movimiento y temperatura y envía en vivo el estado del bebé a una app para el celular por MQTT y WebSockets.",
    },
  },
  {
    date: "Mar – Jun 2025",
    title: "UberClocked",
    category: "University",
    description:
      "Custom PC builder and hardware store that checks part compatibility before checkout, with MercadoPago payments and Auth0 login.",
    es: {
      date: "Mar – Jun 2025",
      title: "UberClocked",
      description:
        "Armador de PCs a medida y tienda de hardware que verifica la compatibilidad de los componentes antes del checkout, con pagos por Mercado Pago e inicio de sesión con Auth0.",
    },
  },
  {
    date: "2024",
    title: "Chess engine & Algorithms",
    category: "University",
    description:
      "A chess engine in Java and Kotlin with the rules kept apart from the interface, and a library of data structures, sorting, search and compression algorithms.",
    es: {
      date: "2024",
      title: "Motor de ajedrez y algoritmos",
      description:
        "Un motor de ajedrez en Java y Kotlin con las reglas separadas de la interfaz, y una librería de estructuras de datos y algoritmos de ordenamiento, búsqueda y compresión.",
    },
  },
  {
    date: "2023 – Present",
    title: "Computer Engineering · Universidad Austral",
    category: "Education",
    description:
      "Bachelor's degree in Computer Engineering in Pilar, Buenos Aires, focused on software architecture, agile methodologies, systems engineering and artificial intelligence.",
    es: {
      date: "2023 – Actualidad",
      title: "Ingeniería Informática · Universidad Austral",
      description:
        "Carrera de grado en Ingeniería Informática en Pilar, Buenos Aires, con foco en arquitectura de software, metodologías ágiles, ingeniería de sistemas e inteligencia artificial.",
    },
  },
];

