import type { Language } from "@/lib/i18n";

type NoteCopy = {
  topic: string;
  title: string;
  lead: string;
  paragraphs: string[];
  takeaway: string;
};

export type Note = {
  slug: string;
  source: string;
  year: number;
  projectId?: number;
  copy: Record<Language, NoteCopy>;
};

// The first two pieces are first-person accounts based on Johan's CV.
// Link the others to their public cases, including the less flattering months.
export const notes: Note[] = [
  {
    slug: "one-page-per-industry",
    source: "Building Intelligence",
    year: 2026,
    copy: {
      en: {
        topic: "B2B sales",
        title: "Where does the email go when someone forwards it?",
        lead: "The person who replies to a sales email might have three other people to convince. I want the page I send them to make that conversation easier.",
        paragraphs: [
          "At Building Intelligence, a security technology company in New York, I built outbound campaigns for the people involved in enterprise buying decisions. I made a separate landing page for each industry and helped redesign the website.",
          "Here’s my test for a page like that. Imagine someone forwards the link to a colleague with no context. Can that colleague tell who it’s for, what it would change about their work and why a call might be worth their time?",
          "The outreach led to more than 60 qualified sales meetings in four months. That’s a result for the campaign as a whole. I can’t isolate how much of it came from changing the landing pages.",
        ],
        takeaway: "Write for the second person who opens the link, too.",
      },
      es: {
        topic: "Ventas B2B",
        title: "¿Quién lee el correo cuando lo reenvían?",
        lead: "Quien responde un correo de ventas a veces tiene que convencer a tres personas más. Quiero que la página que le envío le facilite esa conversación.",
        paragraphs: [
          "En Building Intelligence, una empresa de tecnología para seguridad de Nueva York, armé campañas de prospección dirigidas a quienes deciden las compras en grandes empresas. Preparé una página para cada sector y participé en el rediseño del sitio.",
          "Para revisar una página así, me imagino que alguien le reenvía el enlace a un colega sin explicarle nada. ¿Ese colega entiende para quién es el producto, qué cambiaría en su trabajo y por qué valdría la pena agendar una llamada?",
          "En cuatro meses, la prospección generó más de 60 reuniones con clientes potenciales calificados. Es el resultado de toda la campaña. No tengo cómo aislar el aporte de las páginas.",
        ],
        takeaway: "Escribe también para la segunda persona que abre el enlace.",
      },
    },
  },
  {
    slug: "one-test-at-a-time",
    source: "Johan Alvarez",
    year: 2026,
    copy: {
      en: {
        topic: "AI in marketing",
        title: "Ten new ads. Which one taught us something?",
        lead: "An AI tool can give me ten headlines in a minute. Ask me which one led to a better sales conversation and suddenly I need a lot more context.",
        paragraphs: [
          "For two companies, I built a system that brings the creative, ad copy, website, emails, analytics and A/B tests into one place. What interests me most is being able to follow one idea across all of them.",
          "Take a campaign for a free demo. I’d put the promise in the ad next to the form and the first email. If the ad says “Try it now” and the email says “Book a call,” we’ve asked the customer to change plans halfway through.",
          "My first test would be to make that next step clear and count how many people actually show up. I’d leave the rest alone long enough to learn something.",
        ],
        takeaway: "Before I ask AI for another version, I want to know what we’re testing.",
      },
      es: {
        topic: "IA en marketing",
        title: "Diez anuncios nuevos. ¿Qué aprendimos?",
        lead: "La IA me puede dar diez titulares en un minuto. Si me preguntas cuál llevó a una mejor conversación de ventas, ahí sí necesito mucho más contexto.",
        paragraphs: [
          "Para dos empresas desarrollé un sistema que reúne las piezas creativas, los textos de los anuncios, el sitio web, los correos, la analítica y las pruebas A/B. Lo que más me interesa es seguir una misma idea a lo largo de todo el recorrido.",
          "Pensemos en una campaña para una demostración gratuita. Pondría la promesa del anuncio al lado del formulario y del primer correo. Si el anuncio dice «Pruébalo ya» y el correo dice «Agenda una llamada», le cambiamos el plan al cliente a mitad de camino.",
          "Mi primera prueba sería aclarar desde el inicio cuál es el siguiente paso y contar cuántas personas asisten. Dejaría el resto quieto el tiempo suficiente para aprender algo.",
        ],
        takeaway: "Antes de pedirle otra versión a la IA, quiero saber qué estamos probando.",
      },
    },
  },
  {
    slug: "the-month-after",
    source: "Revy Autos · Pvragon",
    year: 2025,
    projectId: 50,
    copy: {
      en: {
        topic: "Paid acquisition",
        title: "We cut signup costs by 61%. Then September happened.",
        lead: "August was the month I’d put in a headline. September is the one I want to talk about in an interview.",
        paragraphs: [
          "Working on Revy Autos at Pvragon, I pushed for testing the page alongside the ad. The homepage turned 2.7% of clicks into registrations. On pages for different kinds of car sellers, that figure was 7.6%.",
          "On Meta, a registration had cost us $17.94 on average from September 2024 through March 2025. In August 2025 it cost $7.07. That’s where the 61% comes from. The very next month it was $17.34.",
          "One number covers seven months. Each of the other two covers one. Those reports can tell us what we paid. To explain the swing, I’d check which audiences, ads and pages got the budget each week before I decided what to change.",
        ],
        takeaway: "If you’re going to show the best month, bring the next one.",
      },
      es: {
        topic: "Pauta digital",
        title: "Bajamos el costo por registro un 61 %. Y llegó septiembre.",
        lead: "Agosto es el mes que pondría en el titular. De septiembre sí me gustaría hablar en una entrevista.",
        paragraphs: [
          "Cuando trabajaba con Revy Autos en Pvragon, propuse probar la página junto con el anuncio. En la página de inicio, el 2,7 % de los clics terminaba en registro. En las páginas adaptadas a distintos perfiles de vendedores de carros, la cifra fue del 7,6 %.",
          "Entre septiembre de 2024 y marzo de 2025, cada registro en Meta nos costó en promedio US$17,94. En agosto de 2025 costó US$7,07. De ahí sale el 61 %. Al mes siguiente volvió a subir, esta vez a US$17,34.",
          "El primer dato abarca siete meses. Los otros dos corresponden a un mes cada uno. Los reportes me dicen cuánto pagamos. Para entender el cambio, empezaría por revisar cómo se repartió el presupuesto cada semana entre públicos, anuncios y páginas.",
        ],
        takeaway: "Si vas a mostrar tu mejor mes, lleva también los datos del siguiente.",
      },
    },
  },
  {
    slug: "two-people-in-sales",
    source: "Savant International",
    year: 2022,
    projectId: 28,
    copy: {
      en: {
        topic: "Sales automation",
        title: "90,000 contacts. Two people in sales.",
        lead: "At Savant, our sales team was the CEO and one salesperson. Giving them a longer list of trucking companies was the easiest way to make their day harder.",
        paragraphs: [
          "I wanted to know which companies had a paperwork problem we could actually solve. Checking driver documents and processing invoices gave us something specific to ask about in the first email.",
          "I set up Salesforce, connected Segment and SendGrid, and tested opening lines personalized with GPT-3. I also led the four-person automation team that would have to deliver what we sold. That made me pretty picky about the promise in each email.",
          "Cold email brought in around 60 qualified leads and the sales team closed six annual contracts from that channel. The question I’d ask before the next send is simple. Who should sales call first tomorrow morning?",
        ],
        takeaway: "Design the campaign around the people who have to answer the replies.",
      },
      es: {
        topic: "Automatización comercial",
        title: "90.000 contactos. Dos personas en ventas.",
        lead: "En Savant, el equipo de ventas era el gerente y un vendedor. Pasarles otra lista de empresas de transporte era la forma más fácil de complicarles el día.",
        paragraphs: [
          "Quería saber qué empresas tenían un problema de papeleo que pudiéramos resolver. Revisar documentos de conductores y procesar facturas nos daba algo concreto por lo que preguntar en el primer correo.",
          "Configuré Salesforce, conecté Segment y SendGrid y probé distintas formas de iniciar el correo con ayuda de GPT-3. También lideraba al equipo de cuatro personas que tenía que implementar lo que vendíamos. Eso me hacía pensar dos veces en lo que prometía en cada correo.",
          "Los correos en frío generaron unos 60 contactos calificados y el equipo de ventas cerró seis contratos anuales por ese canal. Antes del siguiente envío me haría una pregunta muy sencilla. ¿A quién debería llamar primero el vendedor mañana?",
        ],
        takeaway: "Cuando diseñes la campaña, piensa en quién va a contestar los mensajes.",
      },
    },
  },
];

export function availableNotes(projects: readonly { id: number }[]) {
  return notes.filter((note) => !note.projectId || projects.some(({ id }) => id === note.projectId));
}
