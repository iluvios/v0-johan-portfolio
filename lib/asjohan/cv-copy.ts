import type { CVProfile } from "@/lib/profile-data";
import type { Language } from "@/lib/i18n";
import { careerEntry, spanishPeriod } from "@/lib/asjohan/career";

// Match complete phrases so a new edit in the CV always takes precedence.
// These editions are for display and printing only. The editor retains its original data.
const english = new Map<string, string>([
  [
    "Growth marketer with a software development background and 8+ years in performance marketing and GTM. I build sales systems that turn marketing into pipeline (paid media, outbound, landing pages, lifecycle email and SEO) and the stack underneath them: attribution, CRM and automations, with a heavy focus on A/B testing at every stage.\n\nMost of my work has been for B2B and SaaS companies, ecommerce brands and nonprofits across the US and Latin America, leading teams of up to 8 that usually include UX designers, video editors and social media managers.",
    "I’ve spent more than eight years helping sales and marketing teams find customers. I plan paid campaigns, test landing pages and write the emails that follow a signup. I also set up the CRM, automation and tracking that show which efforts lead to sales.\n\nI’ve led teams of up to eight, including designers, video editors and social media managers. My clients and employers have ranged from B2B software companies to online stores and nonprofits across the US and Latin America.",
  ],
  [
    "Revy Autos: helped cut Meta cost per registered user 61% while scaling spend 13×, through persona landing pages and weekly creative testing. Grew average daily user registrations from 30 to 200 with paid media and ActiveCampaign lifecycle automation.",
    "At Revy Autos, we tested new ads each week and built pages for different types of sellers. The cost per registration on Meta fell from a $17.94 baseline to $7.07 in August 2025. I set up attribution in Wicked Reports and automated email follow-up in ActiveCampaign.",
  ],
  [
    "Autobruder 4WD: rebuilt the Shopify store, tracking and ad accounts from scratch, including a custom camping setup app; conversion rate more than doubled and orders grew 132% in 3 months.",
    "I rebuilt Autobruder’s Shopify store, tracking and ad accounts and built a camping configurator. Online orders rose from 66 to 153 on the same ad budget.",
  ],
]);

const spanish = new Map<string, string>([
  [
    "Senior Growth Marketer · Demand Generation & Martech",
    "Líder de marketing · Generación de demanda y tecnología de marketing",
  ],
  [
    "Medellín, Colombia · Remote (US hours)",
    "Medellín, Colombia · Trabajo remoto en horario de EE. UU.",
  ],
  [
    "Growth marketer with a software development background and 8+ years in performance marketing and GTM. I build sales systems that turn marketing into pipeline (paid media, outbound, landing pages, lifecycle email and SEO) and the stack underneath them: attribution, CRM and automations, with a heavy focus on A/B testing at every stage.\n\nMost of my work has been for B2B and SaaS companies, ecommerce brands and nonprofits across the US and Latin America, leading teams of up to 8 that usually include UX designers, video editors and social media managers.",
    "Llevo más de ocho años ayudando a equipos de ventas y marketing a conseguir clientes. Planeo campañas, pruebo páginas de destino y escribo los correos que recibe cada persona al registrarse. También configuro el CRM, las automatizaciones y la medición para identificar qué esfuerzos se traducen en ventas.\n\nHe liderado equipos de hasta ocho personas con diseñadores, editores de video y responsables de redes sociales. He trabajado con empresas de software, tiendas en línea y organizaciones sin ánimo de lucro en Estados Unidos y América Latina.",
  ],
  [
    "Marketing automation, full funnel strategy and websites for clients across South America and the US.",
    "Estrategia de captación, automatización de marketing y sitios web para clientes en Sudamérica y Estados Unidos.",
  ],
  [
    "Building Intelligence (NY security tech company): built account based outbound to enterprise buying teams, with a landing page for each industry, generating 60+ qualified sales meetings and $90K+ in new ARR in 4 months. Also helped redesign the website and other parts of the funnel.",
    "Para Building Intelligence, en Nueva York, diseñé campañas dirigidas a los equipos de compra de grandes empresas, con una página para cada sector. En cuatro meses conseguimos más de 60 reuniones con prospectos calificados y más de US$90.000 en nuevos ingresos anuales recurrentes. También participé en el rediseño del sitio y del proceso comercial.",
  ],
  [
    "Built an AI marketing system for 2 companies that brings creative, ad copy, website, email, analytics and A/B tests into one place.",
    "Desarrollé para dos empresas una herramienta de IA que reúne piezas creativas, textos de anuncios, páginas, correos, analítica y pruebas A/B.",
  ],
  [
    "Growth partner for brands and startups, from strategy to execution: brand and design updates, websites, tracking, CRM and email marketing. Current and recent clients include Rainforest Foundation US, Building Intelligence and Agentic Software.",
    "Trabajo con marcas y empresas emergentes en estrategia, identidad, diseño web, medición, CRM y correo electrónico. Entre mis clientes recientes están Rainforest Foundation US, Building Intelligence y Agentic Software.",
  ],
  [
    "Revy Autos: helped cut Meta cost per registered user 61% while scaling spend 13×, through persona landing pages and weekly creative testing. Grew average daily user registrations from 30 to 200 with paid media and ActiveCampaign lifecycle automation.",
    "En Revy Autos probamos anuncios cada semana y páginas para distintos perfiles de vendedor. El costo por registro en Meta pasó de US$17,94 en el periodo de referencia a US$7,07 en agosto de 2025. Configuré los correos de seguimiento en ActiveCampaign.",
  ],
  [
    "Helped manage ad budgets of $20K to $70K+ a month across Meta, Google, Reddit, TikTok and YouTube Shorts for Revy Autos and Conformational Aesthetics.",
    "Ayudé a gestionar presupuestos mensuales desde US$20.000 hasta más de US$70.000 para Revy Autos y Conformational Aesthetics en Meta, Google, Reddit, TikTok y YouTube Shorts.",
  ],
  [
    "Implemented and maintained multitouch attribution with Wicked Reports and Triple Whale to guide analysis and spend across revenue channels.",
    "Configuré y mantuve la atribución multicanal en Wicked Reports y Triple Whale para orientar la inversión en publicidad.",
  ],
  [
    "Conformational Aesthetics: set up the Shopify store, Triple Whale attribution, Klaviyo flows and UGC paid social campaigns.",
    "Para Conformational Aesthetics configuré Shopify, Triple Whale y las automatizaciones de Klaviyo. También lancé campañas en redes con contenido de los usuarios.",
  ],
  [
    "Built startup MVPs end to end with AI coding tools (Claude Code, OpenAI Codex), including getmilotrack.com: a HIPAA compliant mileage app for nonprofits that report to insurers and US government agencies, built from requirements to field testing with the first client.",
    "Desarrollé productos con Claude Code y OpenAI Codex. Para Milo Track, una aplicación de registro de kilometraje para organizaciones sin ánimo de lucro, acompañé al primer cliente desde la definición de requisitos hasta las pruebas en campo.",
  ],
  [
    "Automated customer support routing to manage 100+ daily tickets.",
    "Automaticé la asignación de más de 100 solicitudes diarias de soporte.",
  ],
  [
    "International Nurses: rebuilt the brand, website and funnel for a consultancy that helps nurses across Latin America work abroad, adding weekly webinars before the one on one interviews and email lists built from nursing associations; new clients a month nearly doubled.",
    "En International Nurses renové la marca, la web y el proceso de captación. Organicé charlas semanales antes de las entrevistas y preparé listas de correo a partir de asociaciones de enfermería. La consultora pasó de captar 3 o 4 clientes al mes a captar 6 o 7.",
  ],
  [
    "Autobruder 4WD: rebuilt the Shopify store, tracking and ad accounts from scratch, including a custom camping setup app; conversion rate more than doubled and orders grew 132% in 3 months.",
    "Reconstruí la tienda de Autobruder 4WD en Shopify, configuré la medición y las cuentas publicitarias y desarrollé una herramienta para elegir el equipo de camping. Los pedidos en línea pasaron de 66 a 153 con el mismo presupuesto de pauta.",
  ],
  [
    "Rainforest Foundation US: led the technical rebuild of the nonprofit's website without losing a single URL, then ran an SEO overhaul that grew Google search clicks 3.7×.",
    "Dirigí la renovación técnica del sitio de Rainforest Foundation US sin perder ninguna URL. Después del trabajo de SEO, los clics desde Google se multiplicaron por 3,7.",
  ],
  [
    "Led project teams as project manager, hiring and coordinating UX designers, developers and photographers across delivery sprints.",
    "Contraté y coordiné equipos de diseño de experiencia de usuario, desarrollo y fotografía. Me encargué de la planificación y de las entregas.",
  ],
  [
    "Built the funnel and brand communications from scratch, including cold email to 90K trucking contacts with A/B tests and opening lines personalized with GPT-3; working with the sales team, we closed 10+ new automation clients worth $180K+ in ARR.",
    "Creé el proceso de captación y las comunicaciones de marca. Enviamos correos a 90.000 contactos del sector de transporte de carga con pruebas A/B y primeras líneas personalizadas con GPT-3. Junto con ventas conseguimos más de 10 clientes de automatización por más de US$180.000 en ingresos anuales recurrentes.",
  ],
  [
    "Rebuilt the brand, the Webflow website, Salesforce CRM and tracking.",
    "Renové la identidad de marca y el sitio en Webflow. Volví a configurar Salesforce y la medición de las campañas.",
  ],
  [
    "Grew and led an automation team of 4, and handled Salesforce setup, updates and custom Apex development.",
    "Formé y lideré un equipo de automatización de cuatro personas. Me encargué de configurar y actualizar Salesforce y de desarrollar funciones a medida en Apex.",
  ],
  [
    "Managed client implementations, automating invoicing, trucker and truck document checks and manual data entry with UiPath, Python and early AI tools that read invoices and emails.",
    "Dirigí proyectos para automatizar la facturación, la revisión de documentos de vehículos y conductores y la digitación de datos. Usamos UiPath, Python e IA para leer facturas y correos.",
  ],
  [
    "Cofounded a web design, marketing and software agency with 3 partners; I ran sales and client relationships from the first call to delivery.",
    "Cofundé una agencia de diseño web, marketing y software con tres socios. Me encargué de ventas y de la relación con cada cliente desde la primera llamada hasta la entrega.",
  ],
  [
    "Grew the agency from zero to a team of 8 full time and led it, delivering websites, paid media and custom apps for a wide range of clients.",
    "Formé y lideré un equipo de ocho personas de tiempo completo. Desarrollamos sitios web y aplicaciones a medida y gestionamos campañas de publicidad digital.",
  ],
  [
    "Clients included ecommerce brands, education and professional services companies, nonprofits and early stage startups.",
    "Trabajamos con tiendas en línea, empresas de educación y servicios profesionales, organizaciones sin ánimo de lucro y empresas emergentes.",
  ],
  [
    "Contributed to B2B demand generation for 2 SaaS products, accounting software and an ERP, working with the sales team.",
    "Trabajé con ventas en la generación de demanda para dos productos de software empresarial por suscripción, uno de contabilidad y otro de gestión de recursos.",
  ],
  [
    "Raised email open rates from 12% to 35% with segmentation and subject line A/B tests.",
    "Con segmentación y pruebas A/B de asuntos, la tasa de apertura de los correos pasó del 12 % al 35 %.",
  ],
  [
    "Grew webinar attendance from about 10 to 50 people and used the webinars to upsell existing clients.",
    "La asistencia a los seminarios en línea pasó de unas 10 a 50 personas. También aprovechamos las sesiones para ofrecer otros productos a los clientes.",
  ],
  [
    "Built software-contable.co, an SEO comparison site still drawing about 1,500 Google clicks a month two years after I left.",
    "Creé software-contable.co, un comparador que dos años después de mi salida todavía recibía unos 1.500 clics al mes desde Google.",
  ],
  [
    "When I started college, built and ran my own gaming dropshipping store from scratch on Shopify, with orders automated to AliExpress suppliers: about $10K in sales between the online store and in person gaming events, on a $1K Meta ads budget.",
    "Al empezar la universidad abrí una tienda de videojuegos en Shopify y automaticé los pedidos a proveedores de AliExpress. Entre la tienda y los eventos presenciales vendí cerca de US$10.000 con una inversión de US$1.000 en anuncios de Meta.",
  ],
  [
    "Grew the social account from 0 to 5,000 followers in a year through daily posting, partnerships with other gaming pages and in person gaming events, and handled customer support myself.",
    "Con publicaciones diarias, alianzas y eventos, pasé de cero a 5.000 seguidores en un año. Yo mismo atendía a los clientes.",
  ],
  [
    "Started part time in 11th grade, then worked full time before starting college on a full scholarship.",
    "Empecé a trabajar medio tiempo en el último año del colegio. Después trabajé tiempo completo hasta entrar a la universidad con una beca completa.",
  ],
  [
    "Built features, web applications and rapid prototypes with JavaScript, Node.js, Python, Meteor.js and MongoDB.",
    "Desarrollé aplicaciones web, funciones y prototipos con JavaScript, Node.js, Python, Meteor.js y MongoDB.",
  ],
  [
    "Worked on the company's own startup projects, including a year in Apps.co, iNNpulsa Colombia's startup accelerator.",
    "Participé en proyectos propios de la empresa, incluido un año en Apps.co, la aceleradora de iNNpulsa Colombia.",
  ],
  [
    "Growth Marketing",
    "Estrategia y crecimiento",
  ],
  [
    "Marketing Ops & Automation",
    "Operaciones de marketing y automatización",
  ],
  [
    "Analytics & Attribution",
    "Analítica y atribución",
  ],
  [
    "Development & AI",
    "Desarrollo e inteligencia artificial",
  ],
  [
    "Full funnel strategy",
    "Estrategia desde la captación hasta la venta",
  ],
  [
    "B2B demand generation: account based outbound, webinars and email nurture",
    "Generación de demanda B2B con prospección por cuentas, seminarios y correos de seguimiento",
  ],
  [
    "Paid media: Meta, Google, Reddit, TikTok, YouTube, LinkedIn (monthly budgets in the five figures)",
    "Campañas en Meta, Google, Reddit, TikTok, YouTube y LinkedIn con presupuestos mensuales de cinco cifras",
  ],
  [
    "Email & lifecycle marketing",
    "Correo electrónico para cada etapa de la relación con el cliente",
  ],
  [
    "Technical, on page & off page SEO",
    "SEO técnico, optimización de contenidos y enlaces externos",
  ],
  [
    "Direct response copywriting",
    "Redacción de anuncios de respuesta directa",
  ],
  [
    "Salesforce (4 orgs set up from scratch, custom Apex, integrations)",
    "Salesforce en cuatro organizaciones, desde la configuración inicial hasta las integraciones y el desarrollo en Apex",
  ],
  [
    "Sales pipeline automation and tools for sales teams",
    "Automatización del proceso comercial y herramientas para ventas",
  ],
  [
    "Clay (enrichment, outbound)",
    "Clay para enriquecer datos y contactar prospectos",
  ],
  [
    "Lifecycle email & SMS (Twilio)",
    "Correos y SMS de seguimiento con Twilio",
  ],
  [
    "Server GTM & server events",
    "Google Tag Manager y eventos del lado del servidor",
  ],
  [
    "CRO & A/B testing",
    "Optimización de la conversión y pruebas A/B",
  ],
  [
    "AI assisted development: Claude Code, OpenAI Codex, v0, Lovable",
    "Desarrollo con IA mediante Claude Code, OpenAI Codex, v0 y Lovable",
  ],
  [
    "Next.js & React, JavaScript / TypeScript, Node.js",
    "Next.js, React, JavaScript, TypeScript y Node.js",
  ],
  [
    "Python scripting",
    "Automatización con Python",
  ],
  [
    "REST APIs & webhooks; Claude, OpenAI & Gemini APIs",
    "API REST, webhooks e integraciones con Claude, OpenAI y Gemini",
  ],
  [
    "Business Management and Innovation",
    "Administración de negocios e innovación",
  ],
  [
    "Technical Program in Multimedia Design",
    "Técnico en diseño multimedia",
  ],
  [
    "High School Diploma, with honors",
    "Bachiller con honores",
  ],
  [
    "Full scholarship for academic achievement",
    "Beca completa por mérito académico",
  ],
  [
    "GPA 4.3/5.0 while working full time",
    "Promedio de 4,3 sobre 5 mientras trabajaba tiempo completo",
  ],
  [
    "Two year technical track (media técnica) completed during high school",
    "Dos años de media técnica durante el bachillerato",
  ],
  [
    "Saber 11 national exam: top 0.05% in Colombia",
    "Entre el 0,05 % con mejores resultados en las pruebas Saber 11 de Colombia",
  ],
  [
    "English: C2 (TOEFL, 2022)",
    "Inglés C2 (TOEFL, 2022)",
  ],
  [
    "Spanish: Native",
    "Español nativo",
  ],
  [
    "AliExpress dropshipping",
    "Envíos directos con AliExpress",
  ],
]);

export function cvForDisplay(source: CVProfile, language: Language): CVProfile {
  const es = language === "es";
  const translations = es ? spanish : english;
  const translate = (text: string) => translations.get(text) ?? text;

  return {
    ...source,
    title: translate(source.title),
    location: translate(source.location),
    summary: translate(source.summary),
    experiences: source.experiences.map((entry) => ({
      ...entry,
      ...careerEntry(entry, language),
      description: entry.description && translate(entry.description),
      achievements: entry.achievements.map(translate),
      tools: entry.tools?.map(translate),
    })),
    skillCategories: source.skillCategories.map((group) => ({
      category: translate(group.category),
      skills: group.skills.map(translate),
    })),
    education: source.education.map((education) => ({
      ...education,
      degree: translate(education.degree),
      period: es ? spanishPeriod(education.period) : education.period,
      achievements: education.achievements.map(translate),
    })),
    languages: source.languages.map(translate),
  };
}
