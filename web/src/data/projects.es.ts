import type { ProjectText } from "./project-text";

/** Spanish (es-AR) text of each project, keyed by `slug`. Arrays follow the order of `projects.ts`. */
export const projectsEs: Record<string, ProjectText> = {
  bravito: {
    subtitle: "Plataforma de orientación vocacional para orientadores y orientados",
    area: "Educación, full stack",
    videoCaption:
      "Recorrido de un minuto con datos de demo: agenda, sesión, resultados de tests, material compartido, CV y comparadores",
    summary:
      "En Bravito, los orientadores llevan el proceso de orientación vocacional de cada orientado: agendan encuentros, asignan tareas, dan sesiones y comparten material, mientras el orientado sigue su propio recorrido. Lo desarrollamos en el Lab III de la Universidad Austral para un cliente real, desde el discovery del producto hasta producción.",
    features: [
      "Agenda semanal del orientador, con tareas por encuentro y un modo sesión que arranca desde cada encuentro.",
      "Preparación de encuentros: temas de agenda que pasan a la sesión y notas privadas que nunca se envían a la IA.",
      "Un chat con IA donde el orientador consulta sobre el caso de un orientado y reúne opciones de carrera.",
      "Los orientadores comparten videos de YouTube, archivos y links con un orientado, que los encuentra todos en un solo lugar.",
      "Revisión de CV según las reglas de los ATS y comparación con ofertas laborales.",
      "Comparador de universidades donde cada dato funciona como filtro, y puntos de partida por provincia.",
      "Una autoevaluación de inteligencias múltiples (Timón) que los orientados hacen sin crear una cuenta.",
    ],
    role: "Desarrollador full stack en un equipo de seis, co-liderando el producto con un compañero: entrevistas de discovery con el cliente y los stakeholders, decisiones de infraestructura, arquitectura y gestión del equipo, ADRs, y features de API y web de punta a punta. Más de 160 commits.",
    privateNote: "Proyecto del laboratorio de la facultad; el código no es público.",
    links: ["Abrir Bravito", "Hacer el test Timón"],
    shots: ["Inicio de sesión", "Test de inteligencias múltiples (Timón)"],
    metrics: ["personas en el equipo", "co-liderando el producto", "commits míos", "meses, Mar – Dic 2026"],
    milestones: [
      { when: "Mar 2026", text: "Discovery con el cliente y los stakeholders para entender el problema." },
      { when: "Jun 2026", text: "Bases: esquema de la base de datos, quality gates en CI, Docker y deploy continuo." },
      { when: "Sep 2026", text: "Resultados por universidad, ingesta de planes de estudio en cualquier formato y notas compartidas entre orientadores." },
      { when: "Oct 2026", text: "Chat con IA sobre cada caso, agenda de encuentros, armador de CV con revisión ATS y videos de profesionales." },
      { when: "Nov 2026", text: "Comparador de universidades, puntos de partida por provincia y charlas con un profesional." },
    ],
  },
  citypooling: {
    subtitle: "App de carpooling para viajes diarios y viajes de empresa",
    area: "Movilidad, mobile y backend",
    summary:
      "Los conductores publican rutas y rutinas recurrentes, los pasajeros reservan asientos y las comunidades hacen que los viajes queden entre gente que se conoce. Trabajo en la app de Flutter y en el backend de Firebase que maneja reservas, pagos y notificaciones.",
    features: [
      "Rutas de empresa: rutinas que pertenecen a una empresa, con asientos, vehículo y reserva inmediata, que aparecen en la búsqueda de conductores.",
      "Los pasajeros pueden bajarse de un viaje de empresa con reembolso total hasta una fecha límite; los admins cancelan salidas con reembolso y aviso por email.",
      "Un único servicio de ubicación actual compartido por el Home, la búsqueda y la configuración del viaje, que conserva la última ubicación si falla una actualización.",
      "Reglas de Firestore y Storage más estrictas: email verificado para datos sensibles, límites de tamaño y tipo de archivo en las subidas, validación de teléfono, todo cubierto con tests en el emulador.",
      "Calificaciones recalculadas dentro de transacciones y eventos de analítica de producto en Mixpanel.",
      "Notificaciones push web a través del service worker y una página de admin que comparte los viajes abiertos por WhatsApp.",
    ],
    role: "Desarrollador en un equipo de unas ocho personas. 220 commits entre la app y el backend desde septiembre de 2026.",
    privateNote: "Repositorios de la empresa; el código no es público.",
    metrics: ["commits", "desarrolladores", "apps: Flutter web y mobile"],
    milestones: [
      { when: "Sep 2026", text: "Me sumé al equipo: app de Flutter y backend de Firebase, empezando por las tarjetas de viaje del conductor." },
      { when: "Oct 2026", text: "Herramientas de admin: difusión por WhatsApp y por email diario de los viajes abiertos, con filtros por comunidad y ubicación." },
      { when: "Nov 2026", text: "Viajes de empresa con reembolso total, verificación de identidad desde el backend, pedidos de calificación y eventos de Mixpanel." },
    ],
  },
  aurea: {
    subtitle: "Capa de automatización sobre SIU Guaraní y Moodle",
    area: "Educación, hackathon",
    summary:
      "Desarrollado en la HackAI 2026 para la Universidad Austral. AUREA lee los registros académicos de SIU Guaraní y mantiene Moodle sincronizado con ellos, empezando por dar de baja a un alumno de un curso cuando el SIU registra que lo aprobó. Durante la hackathon funcionó solo con datos generados, pero realistas.",
    features: [
      "Inicio de la Oficina de Alumnos con lo que está pendiente de decisión, y un flujo de revisión que muestra lado a lado el SIU, la regla y el curso de cada caso.",
      "Un registro de auditoría que explica qué hizo AUREA y por qué, y reglas de baja que la oficina puede editar.",
      "Inicio del alumno con lo que tiene que hacer, notas nuevas, clases y avisos, además de exámenes y avance en el plan de estudios.",
      "Vista del docente con entregas para corregir y el camino hacia el acta de notas de cada comisión.",
      "Un control de notas que informa las diferencias entre Moodle y el SIU antes de dar de baja a cualquier alumno.",
      "Un rediseño con la identidad de la Universidad Austral: franja institucional azul noche, acciones en azul Austral y mayúsculas clásicas, con cada par de colores verificado en WCAG AA.",
    ],
    role: "Equipo de tres. Hice las vistas de la oficina, del alumno y del docente, el control de notas y el rediseño con la identidad Austral que se ve en el video.",
    privateNote: "Repositorio de la hackathon; el código no es público. La carpeta tiene el video y las capturas.",
    links: ["Carpeta del proyecto"],
    shots: ["Oficina: revisión de un caso", "Inicio del alumno"],
    videoCaption: "Recorrido de un minuto con datos sintéticos: oficina, alumno y docente",
    metrics: ["puesto entre 10 equipos", "personas en el equipo", "vistas: oficina, alumno, docente"],
  },
  vinchi: {
    subtitle: "Pagos privados con rendimiento adelantado, en Midnight",
    area: "Blockchain, hackathon",
    summary:
      "Desarrollado para la hackathon de Midnight. Depositás USDC a plazo y recibís en el momento lUSDv por el capital más el rendimiento que va a generar; con eso les pagás a comercios de forma privada, y cuando el lote vence sigue rindiendo como mUSDv. El modelo de notas de Midnight mantiene los montos y los destinatarios fuera del ledger público.",
    features: [
      "Los depósitos emiten el capital más el rendimiento adelantado al 12 % TNA, con una nota privada por lote.",
      "Los pagos privados a comercios .midnight consumen los lotes del más viejo al más nuevo; el vuelto conserva la fecha de vencimiento de su lote.",
      "Un keeper toma un snapshot del índice de rendimiento al vencimiento y convierte el lote en mUSDv con rebase.",
      "La demo divide la pantalla entre lo que ves vos (tus notas descifradas) y lo que ve la red (commitments, nullifiers y la raíz del árbol de notas).",
      "Contratos en Compact para el vault, los lotes, las transferencias privadas, el registro de comercios y el índice de rendimiento, más una dApp que deposita a través de Lace en una devnet local de Midnight.",
    ],
    role: "Equipo de tres. Trabajé en la spec nativa de Midnight y en el frontend de la dApp, e hice la demo simulada del video.",
    links: ["Carpeta del proyecto", "Spec en GitHub"],
    shots: ["Pago a un comercio: de qué lote sale la plata", "Después de pagar: el ledger solo ve commitments y nullifiers"],
    videoCaption: "Billetera simulada: depósito, pago privado, vencimiento y retiro",
    metrics: ["puesto entre 16 equipos", "personas en el equipo", "TNA adelantada"],
  },
  printscript: {
    subtitle: "Un intérprete para un lenguaje tipado chico, pensado para enseñar",
    area: "Lenguajes, Java",
    summary:
      "PrintScript es el lenguaje de la materia Ingeniería de Software: un lenguaje tipado parecido a JavaScript, con su propio lexer, parser, análisis semántico, intérprete, formatter y linter, publicado como una librería que ejecuta la plataforma Snippet Searcher.",
    features: [
      "Pipeline del intérprete para las versiones 1.0 y 1.1 del lenguaje: tokens, árbol sintáctico, chequeos semánticos y ejecución.",
      "Un REPL y una CLI para ejecutar, validar, formatear y lintear archivos.",
      "Formatter y analizador estático configurados con reglas en YAML.",
      "Ejecución en streaming con una cola de entrada, para que los programas que leen datos se puedan correr desde el navegador.",
      "Publicado como paquetes de Gradle que consumen los servicios de la plataforma.",
    ],
    role: "Único autor del intérprete de 2026.",
    links: ["Intérprete en GitHub"],
    metrics: ["versiones del lenguaje, 1.0 y 1.1", "etapas: del lexer al linter", "autor: yo"],
  },
  "snippet-searcher": {
    subtitle: "Una plataforma para escribir, compartir, testear y lintear snippets de PrintScript",
    area: "Sistemas distribuidos, full stack",
    summary:
      "La plataforma web alrededor de PrintScript: los usuarios escriben, comparten, testean, lintean y formatean snippets, servidos por microservicios en Spring Boot detrás de NGINX en Azure. Trabajé en ella dos años seguidos, en dos equipos distintos.",
    features: [
      "Los snippets se lintean y formatean automáticamente mediante un outbox, y se revalidan cuando cambia la versión del parser.",
      "Un catálogo de reglas con toggles y valores tipados, y tests por snippet que informan su resultado.",
      "Compartir con permisos gestionados por un servicio aparte, e inicio de sesión con Auth0.",
      "Ejecución interactiva desde el navegador, con una cola de entrada.",
      "Deploy en VMs de Azure detrás de NGINX con HTTPS, usando Docker Compose, GitHub Actions y New Relic.",
    ],
    role: "2025: responsable del servicio de snippets y de la infraestructura (más de 200 commits). 2026: el servicio de snippets y la UI web.",
    links: ["Servicio de snippets de 2025"],
    metrics: ["commits en 2025", "años, dos equipos"],
    milestones: [
      { when: "2025", text: "Responsable del servicio de snippets y de la infraestructura en Azure: NGINX, HTTPS, Docker Compose y CI." },
      { when: "2026", text: "De nuevo el servicio de snippets, más la UI web y el outbox que lintea y formatea los snippets." },
    ],
  },
  "advanced-agent": {
    subtitle: "Un sistema multiagente que analiza un repositorio desconocido, hecho sin frameworks",
    area: "Agentes de IA, Python",
    summary:
      "Para la materia Inteligencia Artificial: un harness de agente de código que terminó siendo un equipo de agentes. Un coordinador delega en un explorador, un investigador, un implementador, un tester y un revisor para analizar un repositorio FastAPI desconocido y escribir un informe verificable, con RAG, memoria por proyecto, guardrails y observabilidad, usando solo los SDK de OpenAI y Tavily.",
    features: [
      "Un coordinador sin herramientas propias que delega en cinco subagentes especializados, cada uno con las suyas.",
      "RAG sobre un corpus curado, y búsqueda web cuando el corpus no alcanza.",
      "Memoria por proyecto que le pasa a la siguiente corrida lo que aprendieron las anteriores.",
      "Políticas de seguridad definidas por configuración que, ante la duda, bloquean; avisos cuando no hay avance y guardas contra loops.",
      "Observabilidad mediante un bus de eventos: tokens, costo y latencia de cada llamada al modelo, exportados a OpenTelemetry o Phoenix.",
      "Una consola web que muestra en vivo cada delegación, llamada a herramienta y recuperación mediante Server-Sent Events.",
    ],
    role: "Proyecto en equipo. Hice la consola web: el servidor Flask que ejecuta el coordinador y transmite su bus de eventos, el panel del equipo de agentes, la actividad en vivo, las métricas de observabilidad y el informe final.",
    links: ["Código en GitHub"],
    metrics: ["agentes en el equipo", "tests automatizados", "frameworks de orquestación"],
  },
  "vision-artificial": {
    title: "Visión artificial",
    subtitle: "Cinco TPs, del seguimiento de la mirada a leer una partida de ajedrez desde una foto",
    area: "Académico, visión artificial",
    summary:
      "La materia Visión Artificial de la Universidad Austral, en un equipo de tres: un detector de mirada, un clasificador de piezas de Tetris, localización métrica con una homografía, un detector YOLOv8 propio y un proyecto final que convierte la foto de un tablero de ajedrez real en su posición.",
    features: [
      "Detector de mirada: landmarks de ojos e iris con MediaPipe; diez frames mirando hacia otro lado disparan una alerta.",
      "Piezas de Tetris reconocidas por su forma con momentos de Hu y un árbol de decisión (74,5 % de accuracy con leave-one-out).",
      "Marcadores ArUco ubicados en milímetros mediante una homografía plana, con un error de 2,6 a 5,2 mm en una escena con ground truth conocido.",
      "Un YOLOv8n entrenado para personas, autos, aviones y tanques.",
      "Proyecto final: YOLOv8n-pose encuentra el tablero, YOLOv8n las 12 clases de piezas (mAP50 0,979), una homografía las ubica en sus casillas y la app devuelve el FEN con un link a Lichess.",
    ],
    role: "Equipo de tres. Mis commits están en el TP2: el dataset de fotos de cada pieza, la extracción de momentos de Hu y la demo con la cámara en vivo. Para este portfolio también armé la página de demo y el video, generados corriendo el código de cada proyecto.",
    links: ["Abrir la página de demo", "Carpeta del proyecto"],
    shots: [
      "Proyecto final: casillas y piezas detectadas en un tablero real",
      "TP3: marcadores ubicados en milímetros, vista de cámara y vista cenital",
    ],
    videoCaption: "Un recorrido por los cinco proyectos, con resultados generados por su propio código",
    metrics: ["proyectos", "mAP50 en 12 piezas de ajedrez", "mm de error con una homografía"],
  },
  uberclocked: {
    subtitle: "Armador de PCs a medida y tienda de hardware",
    area: "E-commerce, full stack",
    summary:
      "La gente elige componentes para una PC a medida y UberClocked verifica que sean compatibles antes del checkout. También tiene un catálogo de hardware, un marketplace de la comunidad y cuentas de empresa con descuentos.",
    features: [
      "Chequeos de compatibilidad de socket, memoria y fuente mientras se arma la PC.",
      "Catálogo con filtros por especificación técnica y búsqueda de productos por SKU.",
      "Publicaciones de la comunidad donde los compradores muestran interés y pagan para obtener el contacto del vendedor.",
      "Cuentas de empresa: los usuarios se suman a su empresa por el dominio del email y obtienen su descuento.",
      "Checkout con Mercado Pago y reseñas de productos por usuario.",
    ],
    role: "Backend con un compañero: usuarios, empresas y descuentos, productos, compras y la comunidad. 36 commits.",
    links: ["Abrir UberClocked", "Backend en GitHub"],
  },
  scolar: {
    subtitle: "Gestión escolar para muchas instituciones en una sola plataforma",
    area: "Educación, full stack",
    summary:
      "Un admin global crea escuelas y el admin de cada escuela carga ciclos lectivos, períodos, materias, cursos, alumnos y docentes. Las notas, la asistencia, los boletines y un foro viven en una app web que cambia según el rol.",
    features: [
      "Los datos de cada institución se mantienen separados, y los nuevos admins reciben una invitación por email para definir su contraseña.",
      "Tokens de acceso firmados con la clave RSA propia de la plataforma, con un JWKS publicado.",
      "Boletín oficial, bandeja del foro, exportaciones e importación masiva de alumnos.",
      "Un asistente dentro de la app y modo oscuro.",
      "Corre con Docker Compose, con documentación OpenAPI y un capturador de mails local para desarrollo.",
    ],
    privateNote: "Producto en desarrollo; el código no es público.",
  },
  genopass: {
    subtitle: "Control de acceso de visitantes con credenciales QR",
    area: "Desafío técnico, full stack",
    summary:
      "Hecho para el desafío técnico de selección de Geno Insights: un registro de visitas que funcionaba solo de forma local pasó a ser un sistema central donde los guardias registran visitantes, emiten credenciales QR y registran las salidas.",
    features: [
      "Puesto de guardia con conteo de visitantes en vivo y captura de foto con la webcam.",
      "Una credencial QR por visita, que se escanea desde el navegador para registrar la salida.",
      "Inicio de sesión de guardias con PIN hasheado.",
      "Registros de visitantes diarios e históricos exportados a Excel.",
      "Tests unitarios y de integración con más del 80 % de cobertura.",
    ],
    links: ["Abrir GenoPass", "Código en GitHub"],
    shots: ["Inicio de sesión de guardias"],
    metrics: ["cobertura de tests", "credencial QR por visita"],
  },
  zerodebt: {
    subtitle: "Gastos compartidos y quién le debe a quién",
    area: "App Android",
    summary:
      "Para viajes, departamentos compartidos y cenas: cada uno carga lo que pagó y ZeroDebt calcula la menor cantidad de transferencias para saldar las cuentas del grupo.",
    features: [
      "Grupos para viajes, compañeros de depto o eventos.",
      "Gastos con descripción, monto, fecha y quién pagó.",
      "Saldos que muestran exactamente quién le debe a quién, con la mínima cantidad de pagos.",
      "Las deudas saldadas quedan como historial de pagos.",
    ],
    links: ["Descargar el APK", "Código en GitHub"],
  },
  nufli: {
    subtitle: "Un solo backend para una app de nutrición y una de fitness",
    area: "Salud, backend",
    summary:
      "Cuentas compartidas, nutrición y entrenamiento para dos apps mobile, Nutrity y Flitness, con cada dominio separado y un balance energético diario que combina los dos.",
    features: [
      "Tokens de acceso con refresh tokens rotativos.",
      "Objetivos de calorías y macros a partir de las fórmulas de Mifflin-St Jeor y TDEE.",
      "Volumen de entrenamiento, 1RM estimado y gasto energético del cardio.",
      "Documentación OpenAPI y migraciones con Flyway.",
    ],
    links: ["Código en GitHub"],
  },
  "vir-ttend": {
    subtitle: "Asistencia escolar con alertas tempranas de deserción",
    area: "Educación, colaboración",
    summary:
      "Un sistema de asistencia multi-tenant para escuelas primarias y secundarias, por día o por materia, con alertas por inasistencias reiteradas y reportes mensuales.",
    features: [
      "Un tour de onboarding según el rol, en el cliente y en la demo.",
      "Gestión de usuarios y filtros por rol en la app de demo.",
      "Correcciones en la persistencia de la asistencia, las justificaciones de inasistencias y las alertas.",
      "Configuración de Docker.",
    ],
    role: "Colaborador: las funcionalidades listadas arriba.",
    links: ["Código en GitHub"],
  },
  quantumjam: {
    subtitle: "Ganarle a un método clásico donde falla, con un algoritmo cuántico",
    area: "Computación cuántica, hackathon",
    summary:
      "En un equipo de cuatro calculamos la curva de energía de una cadena H4 estirada (8 qubits) con VQE y le ganamos a CCSD justo donde ese método clásico se rompe. Cada energía se midió con shots, como en hardware real, y toda la zona evaluada quedó dentro de la precisión química. Como extra, corrimos el problema en el procesador ibm_marrakesh de IBM y medimos cuánto recupera la mitigación de errores.",
    features: [
      "Curva de energía en 19 distancias, cada una con su ±σ, contra CCSD y la energía exacta (FCI).",
      "Le gana a CCSD en 7 de 7 puntos estirados (d ≥ 1,8 Å), todos dentro de la precisión química; error máximo de 1,31 mHa.",
      "Distancia de equilibrio R_e = 0,874 ± 0,077 Å y energía de disociación D_e = 318,4 ± 18,7 mHa.",
      "Un ansatz propio (19 excitaciones, 465 compuertas CZ) y medición agrupada con un presupuesto de shots óptimo.",
      "Modelo de ruido, mitigación de errores (post-selección por simetría, ZNE, corrección de lectura) y tapering de 8 a 5 qubits.",
      "Una corrida en ibm_marrakesh: la corrección de lectura más ZNE recuperó 52 mHa del error por ruido.",
    ],
    role: "Equipo de cuatro. Calculé las referencias clásicas (HF, CCSD, FCI), armé el modelo de ruido compartido, la comparación de ansatz, la mitigación de errores y el tapering de qubits, y la página de resultados del video.",
    links: ["Carpeta del proyecto y resultados", "Repositorio del equipo"],
    shots: [
      "VQE sigue la energía exacta mientras CCSD se aleja hasta 30,6 mHa",
      "El mismo problema en ibm_marrakesh, antes y después de la mitigación",
    ],
    videoCaption: "La página de resultados: curva de energía, error contra FCI, corrida en hardware y decisiones",
    metrics: ["puesto entre 12 equipos", "puntos estirados ganándole a CCSD", "mHa de error máximo"],
  },
  "segundos-fc": {
    subtitle: "Qué partidos del Mundial 2026 valen tu tiempo",
    area: "Web, IA, hackathon",
    summary:
      "Hecho en la hackathon \"Tu tiempo, tu Mundial\" de la Universidad Austral. La fase de grupos de 2026 mete 72 partidos en pocas semanas, muchos en horario laboral o de clases en Argentina. Segundos FC rankea cada partido para cada persona según sus equipos y jugadores favoritos, sus horas libres y su gusto por la historia, la viralidad o las sorpresas, para que vea solo los que valen la pena.",
    features: [
      "Preguntas de perfil y equipos favoritos, guardados en el navegador.",
      "Cada partido rankeado por relevancia y clasificado en imperdibles, relevantes y solo resumen, con las horas que lleva cada lista.",
      "Un tope diario de partidos completos que les baja la prioridad a los partidos menos importantes que compiten por el mismo día.",
      "Gemini ajusta los pesos del ranking e infiere equipos a partir de una respuesta de texto libre, con un fallback local si falla.",
      "Los resultados de los últimos cuatro Mundiales como uno de los factores de ponderación.",
    ],
    role: "Hecho con un compañero.",
    links: ["Abrir Segundos FC", "Carpeta del proyecto", "Código en GitHub"],
    shots: [
      "El perfil: equipos, jugadores, horas libres y preferencias",
      "Cada partido con los motivos de su posición en el ranking",
    ],
    videoCaption: "Armado de un perfil, los partidos rankeados y los filtros por categoría",
    metrics: ["puesto entre 8 equipos", "partidos rankeados por persona", "personas en el equipo"],
  },
  besysoft: {
    title: "Gestor de ventas",
    subtitle: "App de consola para los productos, vendedores y ventas de un negocio",
    area: "Desafío técnico, Java",
    summary:
      "Hecho para el desafío técnico de selección de Besysoft: una aplicación Java en capas para el catálogo, los vendedores y las ventas de un negocio, con comisiones.",
    features: [
      "Capas de modelo, repositorio, servicio y CLI, cada una con una única responsabilidad.",
      "Resultados devueltos como valores en lugar de excepciones, con un único manejador de errores.",
      "Interfaz de línea de comandos con Picocli.",
    ],
    links: ["Código en GitHub"],
  },
  tome: {
    subtitle: "Bibliotecas personales y clubes de lectura",
    area: "Proyecto de tesis, full stack",
    summary:
      "Cada persona tiene una biblioteca personal y una pública, carga libros en bloque desde un CSV y organiza clubes de lectura con invitaciones y debates.",
    features: [
      "Búsqueda, filtros y carga masiva desde archivos CSV.",
      "Clubes de lectura: crear, invitar, suscribirse y compartir.",
      "Inicio de sesión con Okta en el frontend y en el backend.",
      "Tests de base de datos en contenedores aislados con Testcontainers.",
    ],
    role: "Hecho para el proyecto de tesis de Jorge López Bauer: mi propio backend en Kotlin y frontend en Next.js.",
    links: ["Código en GitHub"],
  },
  "baby-io": {
    subtitle: "Monitor de bebés con sensores y una app para el celular",
    area: "Hardware e IoT",
    summary:
      "Un Arduino lee sonido, movimiento y temperatura para saber si un bebé está despierto, y quienes lo cuidan ven el estado en vivo en el celular. Un proyecto de Electrónica con Rawson y Ritondale.",
    features: [
      "Sensores de sonido, movimiento y temperatura en un Arduino.",
      "Lecturas enviadas a un backend en Spring Boot por MQTT.",
      "Actualizaciones en vivo por WebSockets para quienes cuidan al bebé.",
      "App en React empaquetada para Android con Capacitor.",
    ],
    links: ["Código en GitHub"],
  },
  "email-service": {
    title: "Servicio de email",
    subtitle: "API de email que cambia de proveedor cuando uno falla",
    area: "Desafío técnico, backend",
    summary:
      "Hecho para el desafío técnico de selección de Sirius: una API REST que envía emails por SparkPost y pasa a SendGrid cuando SparkPost falla.",
    features: [
      "Failover automático entre proveedores.",
      "Tokens de Auth0 con roles de usuario y admin.",
      "Corre con Docker Compose.",
    ],
    links: ["Código en GitHub"],
  },
  chess: {
    title: "Motor de ajedrez",
    subtitle: "Las reglas del ajedrez separadas de la interfaz",
    area: "Académico",
    summary: "Un motor de ajedrez en Java y Kotlin donde las reglas del tablero no dependen de la interfaz que lo dibuja.",
    features: [
      "Jaque, jaque mate, enroque, coronación y el avance doble del peón.",
      "Factories y validadores de movimientos polimórficos.",
    ],
    links: ["Código en GitHub"],
  },
  tictactoe: {
    title: "Ta-te-ti inmutable",
    subtitle: "Un juego donde ningún estado se modifica nunca",
    area: "Académico",
    summary: "Cada jugada construye un tablero nuevo en lugar de modificar el anterior.",
    features: [
      "Estado del juego completamente inmutable.",
      "Más del 85 % de cobertura, con Checkstyle y Spotless aplicando la guía de estilo de Java de Google.",
    ],
    links: ["Código en GitHub"],
  },
  algorithms: {
    title: "Estructuras de datos y algoritmos",
    subtitle: "Librería de la cursada en la Universidad Austral",
    area: "Académico",
    summary: "Estructuras de datos y algoritmos de ordenamiento, búsqueda y compresión, implementados y medidos.",
    features: [
      "Árboles rojo-negro y árboles binarios de búsqueda aleatorizados.",
      "Compresión Huffman, Burrows-Wheeler, run-length y move-to-front.",
      "Tries ternarios de búsqueda, tries R-way y Rabin-Karp.",
      "Algoritmos de ordenamiento medidos empíricamente.",
    ],
    links: ["Código en GitHub"],
  },
};
