import { Link } from "wouter";

const SECCIONES = [
  {
    titulo: "1 · Instalar",
    puntos: [
      <>Descarga <Link href="/descargar" className="text-red">VANTS PC</Link> (incluye el Clipper y lo actualiza solo) o el Clipper suelto.</>,
      <>El Clipper necesita <b>FFmpeg</b> para grabar y convertir. Si no lo tienes, abre PowerShell y escribe <code className="kbd">winget install Gyan.FFmpeg</code>.</>,
      <>Al abrirlo por primera vez detecta tu GPU (NVENC, AMF o Quick Sync) y tus carpetas de Medal y Razer Cortex. Los clips que ya tenías se marcan como vistos: solo procesa los nuevos.</>,
    ],
  },
  {
    titulo: "2 · Grabar con Instant Replay",
    puntos: [
      <>En VANTS PC › Clips PC pulsa <b>Instant Replay</b>. El Clipper graba en segundo plano, sin ventanas, los últimos 30 segundos.</>,
      <>Pulsa <span className="kbd">F8</span> cuando pase la jugada. El clip se guarda en <code className="text-muted">%LOCALAPPDATA%\VANTSGAMES\VANTS-Clipper\clips_instant_replay</code>.</>,
      <>Desde VANTS PC también puedes pulsar «Guardar clip ahora».</>,
    ],
  },
  {
    titulo: "3 · Comando de voz «saca clip»",
    puntos: [
      <>En VANTS PC › Clips PC activa <b>Voz «saca clip»</b>. Cuando veas «Escuchando (es-ES)», ya está listo.</>,
      <>Di «saca clip», «guarda clip» o «clip VANTS». El clip se guarda en menos de un segundo.</>,
      <>El reconocimiento es del propio Windows y funciona sin internet: tu audio no sale del PC. Si Windows no tiene reconocedor de voz en español, instálalo en Configuración › Hora e idioma › Voz.</>,
    ],
  },
  {
    titulo: "4 · Vertical 9:16 y montajes",
    puntos: [
      <>Cada clip nuevo se convierte a vertical 1080×1920 en <code className="text-muted">clips_verticales</code>, listo para Shorts, TikTok y Reels.</>,
      <>Con el editor de VALORANT, el Clipper corta al ritmo de la música (beat-sync) y exporta el montaje en <code className="text-muted">clips_editados</code>.</>,
    ],
  },
  {
    titulo: "5 · Nube y YouTube",
    puntos: [
      <>En <Link href="/mis-clips" className="text-red">Mis clips</Link> subes tus clips a la nube de VANTS (hasta 95 MB). Si los marcas como públicos, salen en la <Link href="/comunidad" className="text-red">comunidad</Link> y en vants.cc.</>,
      <>En VANTS PC puedes activar la <b>subida automática</b>: cada clip nuevo se sube solo y, si conectas tu canal, se publica en YouTube (usa créditos VANTS).</>,
    ],
  },
];

const FAQ = [
  ["¿Me pueden banear por usarlo?", "El Clipper graba la pantalla como cualquier grabador de Windows: no lee la memoria del juego ni se inyecta en él. Aun así, revisa siempre las reglas de cada torneo."],
  ["¿Consume muchos FPS?", "Graba con el codificador de tu GPU, así que el impacto suele ser bajo. Si notas caídas, reduce la resolución o la calidad del Instant Replay en config.json."],
  ["¿Dónde están mis clips?", "En %LOCALAPPDATA%\\VANTSGAMES\\VANTS-Clipper, en las carpetas clips_instant_replay, clips_verticales y clips_editados. VANTS PC los muestra en Clips PC."],
  ["¿Es gratis?", "Sí. La subida a la nube también. Solo la publicación automática en YouTube usa créditos VANTS."],
];

export function Guia() {
  return (
    <div className="wrap py-16">
      <p className="eyebrow">Guía</p>
      <h1 className="heading">Cómo usar VANTS Clipper</h1>
      <p className="sub">De la instalación a tu primer clip en la nube, en cinco pasos.</p>
      <div className="mt-10 grid gap-4">
        {SECCIONES.map((s) => (
          <section key={s.titulo} className="card p-7">
            <h2 className="text-[26px]">{s.titulo}</h2>
            <ul className="mt-3 grid gap-2.5 text-[15px] leading-relaxed text-muted">
              {s.puntos.map((p, i) => <li key={i} className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-red" />{<span>{p}</span>}</li>)}
            </ul>
          </section>
        ))}
      </div>
      <h2 className="heading mt-16 text-[clamp(28px,4vw,40px)]">Preguntas frecuentes</h2>
      <div className="mt-6 grid gap-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="card group p-5">
            <summary className="cursor-pointer list-none font-semibold text-white marker:content-none">
              <span className="flex items-center justify-between gap-4">{q}<span className="text-red transition group-open:rotate-45">+</span></span>
            </summary>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
