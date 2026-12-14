import type { Language } from "@/lib/i18n";

interface StoryCopy {
  role: string;
  title: string;
  impact: string;
  problem: string;
  insight: string;
  setup: string;
  outcome: string;
  lesson: string;
  measures: { value: string; label: string }[];
}

export interface GrowthStory {
  id: number;
  name: string;
  period: string;
  copy: Record<Language, StoryCopy>;
}

// Personal editorial copy, keyed to the published projects. The dates below
// distinguish the campaign comparisons from the length of each engagement.

export const growthStories: GrowthStory[] = [
  {
    id: 50,
    name: "Revy Autos",
    period: "2025",
    copy: {
      en: {
        role: "Senior Martech Specialist at Pvragon",
        title: "What if the ad was fine and the page was the problem?",
        impact: "61% lower cost per registration on Meta in August 2025",
        problem: "Revy helped people sell their cars privately. Every ad sent them to the same slow homepage, where only 2.7% of clicks turned into registrations.",
        insight: "We kept testing ads, but the moment someone clicked, the message changed. I wanted to see what would happen if the page picked up where the ad left off.",
        setup: "I got the team on board with testing pages for different kinds of sellers. We tested new ads every week. I set up attribution in Wicked Reports and built the onboarding emails in ActiveCampaign.",
        outcome: "On the tailored pages, 7.6% of ad clicks led to a signup. Our average cost per registration on Meta fell from $17.94 in September 2024 through March 2025 to $7.07 in August 2025. It rose to $17.34 in September.",
        lesson: "The hard part was getting everyone to agree to test the page. Once we did, we could judge the ad and the page together.",
        measures: [
          { value: "2.7%", label: "Clicks that became signups on the homepage" },
          { value: "7.6%", label: "Clicks that became signups on tailored pages" },
          { value: "$7.07", label: "Cost per registration on Meta in August 2025" },
        ],
      },
      es: {
        role: "Especialista sénior en tecnología de marketing en Pvragon",
        title: "¿Y si el problema estaba en la página y no en el anuncio?",
        impact: "El costo por registro en Meta bajó un 61 % en agosto de 2025",
        problem: "Revy ayudaba a la gente a vender su carro sin intermediarios. Todos los anuncios llevaban a la misma página de inicio. Cargaba lento y solo el 2,7 % de los clics terminaba en un registro.",
        insight: "Cambiábamos los anuncios, pero al hacer clic se perdía el hilo del mensaje. Quería saber qué pasaría si la página retomaba la conversación justo donde la había dejado el anuncio.",
        setup: "Convencí al equipo de probar páginas para distintos perfiles de vendedor. Cada semana probábamos anuncios nuevos. Configuré la atribución en Wicked Reports y los correos de bienvenida en ActiveCampaign.",
        outcome: "En las páginas adaptadas, el 7,6 % de los clics terminó en un registro. En Meta, el costo promedio por registro pasó de US$17,94 entre septiembre de 2024 y marzo de 2025 a US$7,07 en agosto de 2025. En septiembre subió a US$17,34.",
        lesson: "Lo más difícil fue lograr que el equipo se animara a probar otra página. A partir de ahí pudimos evaluar juntos el anuncio y lo que venía después del clic.",
        measures: [
          { value: "2,7 %", label: "De los clics acabó en registro en la página de inicio" },
          { value: "7,6 %", label: "De los clics acabó en registro en las páginas adaptadas" },
          { value: "US$7,07", label: "Costo por registro en Meta en agosto de 2025" },
        ],
      },
    },
  },
  {
    id: 28,
    name: "Savant International",
    period: "2022",
    copy: {
      en: {
        role: "Marketing & Automation Lead",
        title: "Who should a two-person sales team call first?",
        impact: "Cold email brought in about 60 qualified leads and six annual contracts",
        problem: "Savant had about 90,000 contacts in trucking. Sales was the CEO and one salesperson. They needed to find the companies that could use help with repetitive paperwork.",
        insight: "I wanted to find out which tasks were costing dispatchers time. A conversation about checking invoices or driver documents gave our sales team a place to start.",
        setup: "I set up Salesforce, connected Segment and SendGrid, and tested personalized emails. I also grew and led a team of four to automate the work we sold.",
        outcome: "Cold email brought in about 60 qualified leads. Six became clients on prepaid annual contracts. Across all channels, the sales team and I signed at least 10 new automation clients.",
        lesson: "I stayed involved after the sale. Mapping the work with clients gave me specific examples to use in our next conversations.",
        measures: [
          { value: "~60", label: "Qualified leads from cold email" },
          { value: "6", label: "Annual contracts from those leads" },
          { value: "10+", label: "New automation clients across all channels" },
        ],
      },
      es: {
        role: "Líder de marketing y automatización",
        title: "Con dos personas en ventas, ¿a quién llamamos primero?",
        impact: "Conseguimos unos 60 prospectos calificados y seis contratos anuales por correo en frío",
        problem: "Savant tenía unos 90.000 contactos del sector de transporte de carga. En ventas solo estaban el gerente y un vendedor. Había que identificar a las empresas que perdían tiempo con el papeleo.",
        insight: "Quería entender qué tareas les quitaban tiempo a los despachadores. Preguntar cómo revisaban las facturas o los documentos de los conductores nos daba un buen punto de partida.",
        setup: "Configuré Salesforce, conecté Segment y SendGrid y probé distintas versiones de correos personalizados. También formé y lideré un equipo de cuatro personas para implementar las automatizaciones que vendíamos.",
        outcome: "Los correos generaron unos 60 prospectos calificados. Seis firmaron contratos anuales con pago anticipado. Entre todos los canales, el equipo comercial y yo conseguimos al menos 10 clientes nuevos de automatización.",
        lesson: "Seguí en contacto con los clientes después de la venta. Entender sus procesos me dio ejemplos concretos para las siguientes conversaciones comerciales.",
        measures: [
          { value: "~60", label: "Prospectos calificados por correo en frío" },
          { value: "6", label: "Contratos anuales con esos prospectos" },
          { value: "10+", label: "Clientes nuevos de automatización en todos los canales" },
        ],
      },
    },
  },
  {
    id: 43,
    name: "International Nurses",
    period: "2023–2024",
    copy: {
      en: {
        role: "Independent marketing lead",
        title: "Why was nobody asking questions?",
        impact: "New clients grew from 3 or 4 to 6 or 7 a month",
        problem: "I sat in on interviews with nurses considering a move abroad. We were talking about changing countries, jobs and languages. Almost nobody asked a question.",
        insight: "It was a lot to take in on a first call. Who better to talk to than a nurse who’d already made the move?",
        setup: "We added a weekly group webinar before the individual interview. One guest shared his first six months in Berlin. I tested email invitations, organized follow-up in HubSpot and rebuilt the website.",
        outcome: "In three months, 143 people registered for the webinars. Across the wider campaign, the consultancy went from signing 3 or 4 new clients a month to 6 or 7.",
        lesson: "Sitting in on a call changed the order of the entire campaign. I now make time to hear the conversation prospective customers are actually having.",
        measures: [
          { value: "143", label: "Webinar registrations in the first three months" },
          { value: "3 or 4", label: "New clients per month before the changes" },
          { value: "6 or 7", label: "New clients per month after the changes" },
        ],
      },
      es: {
        role: "Líder de marketing independiente",
        title: "¿Por qué nadie hacía preguntas?",
        impact: "De 3 o 4 a 6 o 7 clientes nuevos al mes",
        problem: "Me senté a escuchar las entrevistas con profesionales de enfermería que pensaban irse a trabajar al exterior. Hablábamos de cambiar de país, de trabajo y de idioma. Casi nadie preguntaba nada.",
        insight: "Era demasiada información para una primera llamada. ¿Y si antes podían hablar con alguien que ya hubiera dado ese paso?",
        setup: "Organizamos una charla grupal cada semana antes de la entrevista individual. Un enfermero contó cómo fueron sus primeros seis meses en Berlín. Probé varias invitaciones por correo, organicé el seguimiento en HubSpot y renové el sitio.",
        outcome: "En tres meses se inscribieron 143 personas en las charlas. Con el conjunto de cambios, la consultora pasó de conseguir 3 o 4 clientes nuevos al mes a conseguir 6 o 7.",
        lesson: "Escuchar una llamada cambió el orden de toda la campaña. Desde entonces busco estar presente en las conversaciones con los futuros clientes.",
        measures: [
          { value: "143", label: "Inscripciones a las charlas en los primeros tres meses" },
          { value: "3 o 4", label: "Clientes nuevos al mes antes de los cambios" },
          { value: "6 o 7", label: "Clientes nuevos al mes después de los cambios" },
        ],
      },
    },
  },
  {
    id: 25,
    name: "Autobruder 4WD",
    period: "2024–2025",
    copy: {
      en: {
        role: "Independent ecommerce consultant",
        title: "What else do I need to take this car camping?",
        impact: "Online orders rose from 66 to 153 on the same ad budget",
        problem: "A shopper could find a roof rack, but planning a whole camping setup meant piecing it together from different product pages. The store’s tracking needed work, too.",
        insight: "Someone buying gear for a trip has a more useful question than “What’s in stock?” They want to know what goes together. I wanted the store to help them figure that out.",
        setup: "I rebuilt the Shopify store and its tracking, added more than 10,000 products and built a camping configurator. I also adjusted the Google and Meta campaigns to take shoppers directly to relevant products.",
        outcome: "Online orders went from 66 to 153 as traffic rose 12% on the same ad budget. I compared December 30, 2024 to February 28, 2025 with March 1 to April 30, 2025. We couldn’t reliably track phone orders, so I left them out.",
        lesson: "The catalog, store and campaigns all changed. I can show how the store performed as a whole, but I can’t credit the improvement to the configurator alone.",
        measures: [
          { value: "66 to 153", label: "Online orders" },
          { value: "0.33% to 0.70%", label: "Store conversion rate" },
          { value: "+12%", label: "Store visits on the same ad budget" },
        ],
      },
      es: {
        role: "Consultor independiente de comercio electrónico",
        title: "¿Qué le falta a mi carro para ir de camping?",
        impact: "De 66 a 153 pedidos en línea con el mismo presupuesto de pauta",
        problem: "Era fácil encontrar una parrilla de techo. Para equipar todo el carro había que ir de página en página. La medición de la tienda también necesitaba ajustes.",
        insight: "Quien planea un viaje quiere saber qué piezas funcionan juntas. Quise que la tienda le ayudara a armar el equipo completo.",
        setup: "Reconstruí la tienda en Shopify, configuré la medición, agregué más de 10.000 productos y creé una herramienta para armar el equipo de camping. También ajusté las campañas de Google y Meta para llevar a cada persona al producto que buscaba.",
        outcome: "Con el mismo presupuesto de pauta, las visitas aumentaron un 12 % y los pedidos en línea pasaron de 66 a 153. Comparé el período del 30 de diciembre de 2024 al 28 de febrero de 2025 con marzo y abril de 2025. Excluí los pedidos por teléfono porque no podíamos medirlos con precisión.",
        lesson: "Cambiamos el catálogo, la tienda y los anuncios. Puedo mostrar cómo mejoró la tienda en conjunto, pero no atribuirle todo el resultado a una sola herramienta.",
        measures: [
          { value: "De 66 a 153", label: "Pedidos en línea" },
          { value: "Del 0,33 % al 0,70 %", label: "Conversión de la tienda" },
          { value: "+12 %", label: "Visitas con el mismo presupuesto de pauta" },
        ],
      },
    },
  },
];
