"use client";

import { useLanguage } from "./LanguageProvider";
import PortfolioWindowCard from "./PortfolioWindowCard";

function ProjectCard() {
  const { t } = useLanguage();
  const proyectos = [
    {
      titulo: "Doppel",
      descripcion: t(
        "An open-source browser extension that warns you when an email or website might be imitating a brand. It catches what the eye can't: a Cyrillic «\u0430» in place of a Latin «a», a link whose text shows one domain and points to another, or a sender posing as one of 72 Colombian and global brands. Everything runs in your browser: no backend, and no email ever leaves your computer.",
        "Una extensión de navegador open source que avisa cuando un correo o un sitio podría estar imitando a una marca. Detecta lo que el ojo no ve: una «\u0430» cirílica en lugar de una «a» latina, un enlace cuyo texto muestra un dominio y lleva a otro, o un remitente que se hace pasar por una de 72 marcas colombianas y globales. Todo corre en tu navegador: sin backend, y ningún correo sale de tu equipo."
      ),
      detalles: [
        t("Works in Gmail, Outlook and Yahoo Mail, on Chrome, Brave and Firefox", "Funciona en Gmail, Outlook y Yahoo Mail, en Chrome, Brave y Firefox"),
        t("97.8% detection and 0.7% false positives on 544 test emails", "97,8 % de detección y 0,7 % de falsos positivos en 544 correos de prueba"),
        t("It never claims a domain is fake: it tells you what it couldn't confirm", "Nunca afirma que un dominio sea falso: te dice qué no pudo confirmar"),
      ],
      cta: t("See how it works", "Mira cómo funciona"),
      tecnologias: ["TypeScript", "WXT", "Manifest V3", "Unicode"],
      imagen: "/doppel.png",
      video: undefined,
      github: "https://github.com/AkaMario/Dopple",
      demo: "https://github.com/AkaMario/Dopple#qu%C3%A9-hace",
    },
    {
      titulo: "Emprender",
      descripcion: t(
        "A point of sale for Android built for small businesses: restaurants, rentals, bulk and per-unit retail, and services. Build the cart, record cash or transfer payments, and every sale updates the inventory. It includes sales reports, orders, bookings and appointments, and it all works offline: the data stays on the phone, with manual backups.",
        "Un punto de venta para Android pensado para emprendimientos: restaurantes, alquileres, venta a granel o por unidad y servicios. Arma el carrito, registra el pago en efectivo o transferencia y cada venta descuenta el inventario. Incluye reportes de ventas, pedidos, reservas y citas, y funciona sin internet: los datos se quedan en el teléfono, con respaldos manuales."
      ),
      cta: t("Explore Emprender", "Explora Emprender"),
      tecnologias: [
        "React native",
        "API",
      ],
      imagen: "/emprender.png",
      video: undefined,
      github: "https://github.com/AkaMario/Emprender-pos",
      demo: "https://emprender-gratis.vercel.app/",
    },
    {
      titulo: "envdb",
      descripcion: t(
        "An MCP server and Zed extension that lets your AI agent see your database. It reads your project's .env, finds every PostgreSQL, MySQL or SQLite connection and lets the agent list tables, read schemas, page through rows and run SQL. Zero config, read-only by default, and passwords never reach the model. It also ships a terminal viewer to browse and edit tables yourself.",
        "Un servidor MCP y extensión de Zed que le permite a tu agente de IA ver tu base de datos. Lee el .env del proyecto, encuentra cada conexión PostgreSQL, MySQL o SQLite y deja que el agente liste tablas, lea esquemas, recorra filas y ejecute SQL. Sin configuración, en solo lectura por defecto y sin que las contraseñas lleguen al modelo. Incluye un visor de terminal para explorar y editar tablas tú mismo."
      ),
      cta: t("Download it", "Descárgalo"),
      tecnologias: ["Python", "Rust", "MCP", "Zed", "PostgreSQL", "MySQL", "SQLite"],
      imagen: "/envdb.png",
      video: undefined,
      github: "https://github.com/AkaMario/envdb",
      demo: "https://pypi.org/project/envdb/",
    },
    {
      titulo: "Urbanest IA",
      descripcion: t(
        "An AI platform for finding rentals in Cartagena by just asking, like \"apartments in Manga between 1.5 and 2.5 million with 2 bedrooms\". A local model on Ollama turns the request into a search, background jobs with Celery and Redis run ethical scraping, and the results are normalized in PostgreSQL to compare prices and spot opportunities in a chat interface.",
        "Una plataforma con IA para buscar arriendos en Cartagena con solo pedirlo, como «apartamentos en Manga entre 1,5 y 2,5 millones con 2 habitaciones». Un modelo local en Ollama convierte la petición en una búsqueda, tareas en segundo plano con Celery y Redis hacen scraping ético, y los resultados se normalizan en PostgreSQL para comparar precios y detectar oportunidades en una interfaz de chat."
      ),
      cta: t("Watch it in action", "Mírala en acción"),
      tecnologias: [
        "React",
        "FastAPI",
        "Docker",
        "Python",
        "Scrapy",
        "Ollama",
        "Redis",
      ],
      imagen: "/Urbanest-IA.png",
      video: undefined,
      github: "https://github.com/AkaMario/Scraper-Urbanest-IA",
      demo: "https://youtu.be/KcoUACkpNy4",
    },
    {
      titulo: "LexBattle",
      descripcion: t(
        "A real-time word game. Play solo and complete the alphabet before time runs out, or create a private room, share the code and compete in turns with friends. Each turn gives you a letter and 30 seconds; fast answers earn bonus points and three mistakes knock you out. Categories include animals, countries, cities, technology and programming, synced live with Supabase Realtime.",
        "Un juego de palabras en tiempo real. Juega solo y completa el abecedario antes de que se acabe el tiempo, o crea una sala privada, comparte el código y compite por turnos con tus amigos. Cada turno te da una letra y 30 segundos; responder rápido suma puntos extra y tres errores te eliminan. Hay categorías de animales, países, ciudades, tecnología y programación, sincronizadas en vivo con Supabase Realtime."
      ),
      cta: t("Play a round", "Juega una partida"),
      tecnologias: ["React", "TypeScript", "Tailwind CSS", "Supabase"],
      imagen: "/Lexbattle.png",
      video: undefined,
      github: "https://github.com/AkaMario/LexBattle",
      demo: "https://akamario.github.io/LexBattle/",
    },
    /* Oculto por ahora (no eliminar):
    {
      titulo: t("Graphing method calculator", "Calculadora del método gráfico"),
      descripcion: t("Solve linear equations and explore their graphs in one place.", "Resuelve ecuaciones lineales y explora sus gráficas en un solo lugar."),
      cta: t("Try a calculation", "Prueba un cálculo"),
      tecnologias: ["React", "TypeScript", "Tailwind CSS", "Math"],
      imagen: "/Metodo-grafico.png",
      video: undefined,
      github: "https://github.com/AkaMario/Metodo-grafico",
      demo: "https://akamario.github.io/Metodo-grafico/",
    },
    */

    /* Landing de DNAMYK oculta por ahora (no eliminar):
    {
      titulo: "DNAMYK",
      descripcion: t("A fast, clear landing page for a Colombian technology startup.", "Una landing rápida y clara para una empresa tecnológica colombiana."),
      cta: t("Visit the site", "Visita el sitio"),
      tecnologias: ["Astro", "Figma", "Git", "Tailwind CSS"],
      imagen: "/dnamyk.png",
      video: undefined,
      github: "https://github.com/joshtin2505/dnamyk-landing",
      demo: "https://dnamyk.com/",
    },
    */


  ];

  const [destacado, ...resto] = proyectos;
  const renderCard = (proyecto: (typeof proyectos)[number], featured = false) => (
    <PortfolioWindowCard
      key={proyecto.titulo}
      title={proyecto.titulo}
      description={proyecto.descripcion}
      actionLabel={proyecto.cta}
      featured={featured}
      image={proyecto.imagen}
      details={"detalles" in proyecto ? proyecto.detalles : undefined}
      technologies={proyecto.tecnologias}
      demo={proyecto.demo}
      github={proyecto.github}
      kind="project"
    />
  );

  // The featured card sits apart; the rest share one grid where every card is
  // the same size (auto-rows-fr) and animates in as one block, so they never
  // look out of line while scrolling.
  return (
    <div data-animate="stagger" className="flex min-w-0 flex-col gap-6">
      {renderCard(destacado, true)}
      <div className="grid min-w-0 auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2">
        {resto.map((proyecto) => renderCard(proyecto))}
      </div>
    </div>
  );
}

export default ProjectCard;
