import type { CaseStudy, Project } from "@/lib/projects";

type ProjectText = {
  impact: string;
  description: string;
  client?: string;
} & Partial<Pick<CaseStudy, "role" | "year" | "problem" | "approach" | "metrics" | "learnings">>;

// The Spanish edition changes only the narrative. Titles, covers, gallery and
// links come directly from the project record, in either language.
const stories: Record<number, ProjectText> = {
  41: {
    impact: "676 conversaciones por WhatsApp desde Google Ads a menos de US$2 cada una",
    description: "Tecnoprotejidos fabrica mallas, hilos y cuerdas en Colombia desde 1998. En Energy Media creamos la marca Redepesca y un sitio donde cada cliente podía encontrar la malla que necesitaba y pedir una cotización por WhatsApp.",
    year: "2021",
    role: "Líder de proyecto en Energy Media",
    problem: "Una persona que busca una malla para que su gato no se salga al balcón difícilmente empieza por el nombre del fabricante. ¿Cómo conectamos esas búsquedas con el equipo comercial?",
    approach: "Organicé la tienda por usos, desde la pesca hasta la seguridad en casa. En Google Ads probé búsquedas como “malla para gatos” y “mallas para terrazas”. Configuré el seguimiento de las conversaciones de WhatsApp y HubSpot para organizar los contactos.\n\nEn 2021, las campañas de búsqueda generaron 676 conversaciones con una inversión de 4,63 millones de pesos. La campaña principal convirtió el 14 % de sus clics en conversaciones.",
    metrics: [
      { value: "676", label: "Conversaciones en WhatsApp desde Google Ads" },
      { value: "< US$2", label: "Costo por conversación, unos 6.850 pesos colombianos" },
      { value: "14 %", label: "Clics que terminaron en una conversación en la campaña principal" },
      { value: "654.000", label: "Personas alcanzadas con Meta Ads" },
    ],
  },
  49: {
    impact: "La tasa de apertura de los correos pasó del 12 % al 35 % y la asistencia a las charlas se multiplicó por cinco",
    description: "En PSL trabajé con ventas para conseguir clientes para dos productos. Para Loggro Pymes manejé Google Ads y SEO. Para Loggro ERP estuve a cargo de los boletines y los seminarios en línea.",
    year: "Enero a noviembre de 2018",
    role: "Analista de marketing digital en PSL Software",
    problem: "En muchas pymes, el contador elige el software contable. Para el ERP, en cambio, queríamos que los clientes actuales conocieran otras funciones que les podían servir.",
    approach: "Creé software-contable.co para que los contadores pudieran comparar opciones cuando empezaban a buscar. Para el ERP, segmenté los correos, probé asuntos y preparé recordatorios para las charlas con ayuda del equipo de ventas.\n\nEn enero de 2021, unos dos años después de mi salida, el comparador aún recibía cerca de 1.500 clics al mes desde Google.",
    metrics: [
      { value: "20 % a 55 %", label: "Inscritos que asistían a las charlas" },
      { value: "10 a 50", label: "Asistentes por charla, aproximadamente" },
      { value: "12 % a 35 %", label: "Apertura de correos a lo largo de 20 envíos" },
      { value: "1.496", label: "Clics de Google al comparador en enero de 2021" },
    ],
  },
  54: {
    client: "Conformational Aesthetics, a través de Pvragon",
    impact: "Tienda en Shopify, anuncios con creadores, atribución y prospección para centros de estética",
    description: "En Pvragon configuré la tienda de esta marca de cuidado de la piel y conecté las ventas con Triple Whale y Klaviyo. También preparé el proceso comercial para encontrar centros de estética interesados en distribuir el producto.",
    year: "Abril a diciembre de 2025",
    role: "Especialista en tecnología de marketing en Pvragon",
    problem: "La marca necesitaba saber cuánto le costaba conseguir una compra en Meta y desarrollar un segundo canal de ventas con centros de estética.",
    approach: "Puse en marcha la tienda en Shopify, coordiné variaciones de los videos de los creadores y lancé campañas en Meta. Configuré la atribución en Triple Whale y los correos automáticos en Klaviyo.\n\nEl costo por compra rondaba los US$167. Analicé los resultados y propuse cambiar la estrategia. El equipo decidió seguir con Advantage+. Para el canal B2B, conecté Apollo, ActiveCampaign y Calendly para identificar posibles aliados, hacer seguimiento y agendar llamadas.",
  },
  29: {
    impact: "Los clics desde Google se multiplicaron por 3,7 entre julio y octubre de 2025",
    description: "En 2024 reconstruí el sitio en WordPress y migré 220 artículos. En 2025 trabajé en el SEO mientras el equipo de comunicaciones desarrollaba sus campañas. El crecimiento fue un esfuerzo compartido.",
    year: "Rediseño en 2024 y SEO en 2025",
    role: "Responsable del desarrollo y la migración",
    problem: "El blog de la fundación llevaba años atrayendo tráfico. Al cambiar la estructura del sitio teníamos que cuidar cada enlace y mantener el contenido fácil de actualizar.",
    approach: "Darwin, el diseñador de experiencia de usuario, coordinó el rediseño con comunicaciones. Yo reconstruí 35 páginas en Elementor y pasé los artículos de Divi al editor de WordPress. Conservé o redirigí cada URL.\n\nDespués mejoré la velocidad, conecté artículos relacionados, reorganicé contenidos y automaticé la creación de descripciones para publicaciones antiguas.",
    metrics: [
      { value: "652 a 2.408", label: "Clics semanales en Google, del 6 de julio al 26 de octubre de 2025" },
      { value: "16,5 a 6,5", label: "Posición media en Google" },
      { value: "0,7 % a 1,3 %", label: "Tasa de clics en los resultados de búsqueda" },
      { value: "35 + 220", label: "Páginas reconstruidas y artículos migrados" },
    ],
  },
  37: {
    impact: "69.400 visitas con US$59.800 en publicidad donada por Google",
    description: "Con Energy Media ayudé a la Fundación Lupines a conseguir la donación de Google Ad Grants. Desarrollé el sitio de la fundación y administré las campañas de búsqueda.",
    year: "Octubre de 2019 a agosto de 2022",
    role: "Líder de proyecto en Energy Media",
    problem: "La fundación apoya a niños con discapacidad. Necesitaba una página para dar a conocer su trabajo y una forma de llegar a más personas sin presupuesto de pauta.",
    approach: "Acompañé la solicitud del programa, construí lupines.org en WordPress y organicé las campañas para enviar a cada visitante a la página adecuada. En seis meses llegamos a unos 14.000 clics por trimestre.\n\nDurante el último año, Google limitó varias campañas por las condiciones del programa y bajó el tráfico. Entregué la cuenta en el tercer trimestre de 2022.",
    metrics: [
      { value: "69.400", label: "Visitas desde anuncios de búsqueda" },
      { value: "US$59.800", label: "Presupuesto donado que se utilizó" },
      { value: "US$0,86", label: "Costo promedio por clic" },
      { value: "713.000", label: "Impresiones de anuncios" },
    ],
  },
  31: {
    client: "Triada Academy",
    impact: "1.100 estudiantes activos en las primeras 11 semanas",
    description: "En Energy Media lideré la creación de una plataforma educativa que reunía los cursos, las clases en vivo, el programa de referidos y un foro para estudiantes. En sus primeras 11 semanas registró unas 38.000 sesiones.",
    year: "Septiembre de 2021 a marzo de 2022",
    role: "Líder de proyecto en Energy Media",
    problem: "Los fundadores ya tenían una comunidad, profesores y alianzas con creadores. Necesitaban un espacio donde los estudiantes pudieran tomar clases y volver a consultar el material.",
    approach: "Lideré el trabajo de marca y experiencia de usuario, desarrollé la plataforma, el foro y una aplicación de señales de mercado. También edité videos y gestioné las campañas dirigidas a quienes ya habían mostrado interés. Los fundadores se encargaron de las alianzas y la comunidad.",
    learnings: "Medimos el uso de la plataforma, pero no configuramos el seguimiento de inscripciones y ventas. Desde entonces defino esos eventos antes del lanzamiento.",
    metrics: [
      { value: "38.000", label: "Sesiones en las primeras 11 semanas" },
      { value: "1.300", label: "Sesiones diarias en el pico del lanzamiento, aproximadamente" },
      { value: "54 %", label: "Sesiones con interacción" },
    ],
  },
  45: {
    impact: "De la idea a los primeros usuarios en menos de dos meses",
    description: "En Pvragon, dos personas creamos una plataforma para que las agencias de selección pudieran verificar referencias laborales con ayuda de IA. También preparé el proceso para contactar a las agencias.",
    year: "Octubre de 2025 a enero de 2026",
    role: "Producto y prospección B2B en Pvragon",
    problem: "Verificar una por una las referencias de cada candidato les tomaba mucho tiempo a los equipos de selección.",
    approach: "Desarrollamos el producto con Claude, Next.js, Supabase, Vercel y Twilio. Para conseguir demostraciones, organicé listas de agencias en Apollo, configuré el CRM y los correos en ActiveCampaign y conecté Calendly. También preparé secuencias de mensajes en LinkedIn.",
  },
  46: {
    impact: "Del registro de viajes en papel a informes digitales para aseguradoras y entidades públicas",
    description: "Creé en Pvragon una aplicación para organizaciones sin ánimo de lucro que prestan servicios de transporte. La probamos con nuestro primer cliente y después preparé campañas para llegar a otras organizaciones del sector.",
    year: "Octubre de 2025 a enero de 2026",
    role: "Producto y automatización comercial en Pvragon",
    problem: "Los equipos anotaban los recorridos a mano y luego debían presentar el kilometraje en el formato que exigía cada aseguradora o entidad pública.",
    approach: "Trabajé con el primer cliente y su equipo contable para definir y probar los informes en campo. Después busqué organizaciones similares y conecté Apollo, ActiveCampaign y Calendly para el seguimiento comercial. Dejé la empresa antes de que empezaran las pruebas de correo, así que no tengo cifras de esas campañas.",
  },
  44: {
    impact: "Renovación de marca, textos y sitio web para una empresa de inteligencia artificial",
    description: "Trabajé con Agus, director de Agentic Software, en la marca y los contenidos de su nuevo sitio. Creamos en Lovable una web para presentar sus servicios de automatización, agentes de IA y software a medida.",
    year: "Marzo de 2026",
    role: "Marca, sitio web y contenidos",
  },
  42: {
    impact: "Siete sitios web para un grupo de restaurantes de alta cocina",
    description: "Desarrollé en WordPress siete sitios para los restaurantes de Grupo Carmen en Colombia.",
  },
  53: {
    impact: "Sitio web para un estudio de diseño y construcción en Medellín",
    description: "Cerré el proyecto, escribí los textos y coordiné el diseño de experiencia de usuario. Una vez aprobados los diseños en Figma, desarrollé en Next.js el sitio de Qrvas Estudio para presentar sus proyectos residenciales, comerciales y de oficinas.",
  },
  52: {
    impact: "Sitio para un estudio de interiorismo, mobiliario y construcción",
    description: "Trabajé con las dos hermanas que dirigen María & María Studio. Me encargué de la venta, los textos y la coordinación del diseño. Tras la aprobación en Figma, desarrollé el sitio en Next.js con ayuda de IA.",
  },
  48: {
    impact: "Tienda en Shopify para una marca de accesorios para el cabello",
    description: "Desarrollé la tienda de Dye Candy en Shopify para vender su aplicador de tinte para el cabello.",
  },
  47: {
    impact: "Tienda en línea para una marca colombiana de bienestar",
    description: "Desarrollé la tienda de Nusalife en WordPress con WooCommerce, Elementor y Crocoblock.",
  },
  38: {
    impact: "Un restaurante de mar con reservas en línea",
    description: "Creé el sitio de Pesqueira, un restaurante de mar con certificaciones de sostenibilidad. Integré las reservas en línea en WordPress con Elementor.",
  },
  30: {
    impact: "Una tienda de bonsáis en Shopify",
    description: "Desarrollé en Shopify la tienda en línea de Zen Bonsai.",
  },
  40: {
    impact: "Sitio web para una consultora internacional de sostenibilidad",
    description: "Diseñamos junto con La Casa de Carlota el sitio de Socionaut, una firma especializada en desempeño social y sostenibilidad. Lo desarrollé en WordPress con Elementor.",
  },
  51: {
    impact: "Un sitio para pedir servicio de despinche a domicilio en Bogotá",
    description: "Dirigí el proyecto y desarrollé el sitio de Despincha Ya en WordPress con Elementor y Crocoblock.",
    year: "2021",
    role: "Gerente de proyecto y desarrollador web",
  },
  35: {
    impact: "Sitio de una veterinaria con más de dos millones de seguidores",
    description: "Desarrollé la página de Lauvet, veterinaria y creadora de contenido.",
  },
  33: {
    impact: "Sitio web para un club colombiano de fútbol femenino",
    description: "Desarrollé en WordPress con Elementor la web del Club Deportivo Formas Íntimas, uno de los principales clubes de formación de futbolistas en Colombia.",
  },
  32: {
    impact: "Sitio web para una inmobiliaria de El Poblado, Medellín",
    description: "Desarrollé el sitio de Inmobiliaria Lleras, una de las agencias de finca raíz con más trayectoria en El Poblado.",
  },
};

const terms: Record<string, string> = {
  "Landing page optimization": "Optimización de páginas de destino",
  "Email automation": "Automatización de correos",
  Attribution: "Atribución",
  "Web development": "Desarrollo web",
  "Site migration": "Migración web",
  "Shopify development": "Desarrollo en Shopify",
  "Custom app": "Aplicación a medida",
  "Conversion optimization": "Optimización de la conversión",
  "Tracking setup": "Configuración de la medición",
  Branding: "Identidad de marca",
  "Email & webinars": "Correo y seminarios en línea",
  Email: "Correo electrónico",
  Webinars: "Seminarios en línea",
  "CRM & tracking": "CRM y medición",
  "Cold email": "Correo en frío",
  "RPA automation": "Automatización de procesos",
  "Branding & UX": "Marca y experiencia de usuario",
  "Platform development": "Desarrollo de plataformas",
  "Video editing": "Edición de video",
  "Retargeting ads": "Anuncios de remarketing",
  "App development": "Desarrollo de aplicaciones",
  "B2B outreach": "Prospección B2B",
  "Email A/B testing": "Pruebas A/B de correo",
  "AI coding": "Desarrollo con IA",
  "LinkedIn automation": "Automatización de LinkedIn",
  "AI content": "Contenido con IA",
  "Shopify setup": "Configuración de Shopify",
  "UGC campaigns": "Campañas con creadores",
  Copywriting: "Redacción publicitaria",
  "Online reservations": "Reservas en línea",
  "WooCommerce development": "Desarrollo en WooCommerce",
  "Landing Page Testing": "Pruebas de páginas de destino",
  "Lifecycle Automation": "Automatización del ciclo de vida del cliente",
  "Site Migration": "Migración web",
  "Technical SEO": "SEO técnico",
  "Responsive Design": "Diseño adaptable",
  "Custom App": "Aplicación a medida",
  "Catalog Scaling": "Ampliación del catálogo",
  "Email Marketing": "Marketing por correo",
  "Social Media": "Redes sociales",
  "AI document processing": "Procesamiento de documentos con IA",
  Nonprofit: "Organizaciones sin ánimo de lucro",
  "Platform Development": "Desarrollo de plataformas",
  "Brand & UX": "Marca y experiencia de usuario",
  Community: "Comunidad",
  "Project Management": "Gestión de proyectos",
  "A/B testing": "Pruebas A/B",
  "AI content gen": "Creación de contenido con IA",
  "Paid Social": "Publicidad en redes",
  Ecommerce: "Comercio electrónico",
  Consulting: "Consultoría",
  Restaurants: "Restaurantes",
  "Real Estate": "Finca raíz",
  Sports: "Deportes",
  Veterinary: "Veterinaria",
};

export function spanishProject(project: Project): Project {
  const text = stories[project.id];
  const translate = (term: string) => terms[term] ?? term;
  const entry = project.case_study;
  return {
    ...project,
    client: text?.client ?? project.client,
    impact: text?.impact ?? project.impact,
    description: text?.description ?? project.description,
    tags: project.tags.map(translate),
    case_study: entry && {
      ...entry,
      year: text?.year ?? entry.year,
      role: text?.role ?? entry.role,
      work: entry.work.map(translate),
      metrics: text?.metrics ?? entry.metrics,
      problem: text?.problem ?? entry.problem,
      approach: text?.approach ?? entry.approach,
      learnings: text?.learnings ?? entry.learnings,
    },
  };
}
