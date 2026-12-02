import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "../lib/api";
import { ClipCard } from "../components/ClipCard";
import { IcoDescarga, IcoEscudo, IcoFlecha, IcoMic, IcoMusica, IcoNube, IcoPc, IcoReplay, IcoVertical, IcoYoutube } from "../components/Iconos";

const FUNCIONES = [
  { icono: IcoReplay, titulo: "Instant Replay en GPU", texto: "Graba en segundo plano con el codificador de tu tarjeta (NVIDIA, AMD o Intel). Pulsa F8 y guarda los últimos segundos de la partida." },
  { icono: IcoMic, titulo: "Di «saca clip»", texto: "Con VANTS PC, el clip se guarda por voz en menos de un segundo. El reconocimiento es local en Windows: tu audio no sale del PC." },
  { icono: IcoVertical, titulo: "9:16 automático", texto: "Cada clip nuevo se convierte a vertical 1080×1920 listo para Shorts, TikTok y Reels, con música de fondo opcional." },
  { icono: IcoMusica, titulo: "Montajes de VALORANT", texto: "Editor beat-sync: corta al ritmo de la música, añade intro y exporta en 9:16 o 16:9 sin abrir un editor." },
  { icono: IcoNube, titulo: "Tu nube en VANTS", texto: "Sube tus clips a clips.vants.cc (hasta 95 MB) y aparecen en tu perfil de vants.cc y en la comunidad si los haces públicos." },
  { icono: IcoYoutube, titulo: "Publica en YouTube", texto: "Desde VANTS PC, los clips subidos se publican en tu canal sin volver a subirlos (usa créditos VANTS)." },
];

const PASOS = [
  { n: "01", titulo: "Instala", texto: "Descarga VANTS PC (ya incluye el Clipper) o el Clipper suelto. Windows 10 u 11." },
  { n: "02", titulo: "Juega", texto: "Activa Instant Replay. El Clipper graba en segundo plano mientras juegas." },
  { n: "03", titulo: "Guarda", texto: "Pulsa F8 o di «saca clip». Tu jugada queda guardada, en vertical y lista para subir." },
];

export function Home() {
  const descargas = useQuery({ queryKey: ["descargas"], queryFn: api.descargas, staleTime: 300_000 });
  const comunidad = useQuery({ queryKey: ["comunidad", ""], queryFn: () => api.comunidad() });
  const clipper = descargas.data?.clipper;

  return (
    <>
      {/* Portada */}
      <section className="relative overflow-hidden border-b border-line">
        <img src="/img/arena.webp" alt="" className="absolute inset-0 size-full object-cover opacity-30" fetchPriority="high" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,rgba(255,13,46,0.28),transparent_55%),linear-gradient(180deg,rgba(7,7,10,0.2),#07070a_92%)]" />
        <div className="wrap relative grid gap-12 py-20 md:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="eyebrow">VANTS GAMES · Clipper</p>
            <h1 className="text-[clamp(44px,8vw,92px)] leading-[0.88] font-extrabold">
              Tu jugada,<br />guardada antes<br /><span className="text-red">de que la grites.</span>
            </h1>
            <p className="sub">
              Instant Replay en GPU con <span className="kbd">F8</span>, comando de voz «saca clip», vertical 9:16 automático y tus clips en la nube de VANTS. Gratis para Windows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/descargar" className="btn text-[16px]"><IcoDescarga /> Descargar gratis</Link>
              <Link href="/guia" className="btn-ghost text-[16px]">Cómo funciona <IcoFlecha className="size-4" /></Link>
            </div>
            <p className="mt-5 text-[13px] text-dim">
              {clipper ? <>Versión {clipper.version} · incluido en VANTS PC {descargas.data?.pc?.version ?? ""}</> : descargas.isLoading ? "Buscando la última versión…" : "Windows 10 y 11 · 64 bits"}
            </p>
          </div>
          <div className="card relative overflow-hidden p-6 shadow-2xl shadow-red/10">
            <div className="flex items-center justify-between">
              <span className="chip"><span className="size-2 rounded-full bg-red shadow-[0_0_10px] shadow-red" /> Instant Replay</span>
              <span className="font-mono text-[12px] text-dim">F8 · 30 s</span>
            </div>
            <div className="mt-6 grid grid-cols-[repeat(24,minmax(0,1fr))] items-end gap-[3px]" aria-hidden>
              {Array.from({ length: 24 }, (_, i) => (
                <span key={i} className="rounded-sm bg-red/80" style={{ height: `${18 + ((i * 37) % 60)}px`, opacity: 0.35 + (i / 24) * 0.65 }} />
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-line bg-carbon p-4">
              <p className="flex items-center gap-2 text-[13px] text-muted"><IcoMic className="size-4 text-violet" /> Escuchando (es-ES)</p>
              <p className="mt-2 font-display text-[28px] font-extrabold tracking-wide text-white uppercase">«Saca clip»</p>
              <p className="mt-1 text-[13px] text-green">Clip guardado · VALORANT_Ace.mp4</p>
            </div>
          </div>
        </div>
      </section>

      {/* Funciones */}
      <section className="wrap py-20">
        <p className="eyebrow">Qué hace</p>
        <h2 className="heading">Todo para tus clips,<br />sin salir del juego</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONES.map((f) => (
            <div key={f.titulo} className="card p-6 transition hover:border-red/50">
              <span className="grid size-11 place-items-center rounded-xl bg-red-soft text-red"><f.icono /></span>
              <h3 className="mt-4 text-[22px]">{f.titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pasos */}
      <section className="border-y border-line bg-carbon">
        <div className="wrap grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">En 3 pasos</p>
            <h2 className="heading">De la jugada<br />al clip</h2>
            <p className="sub">Sin configuraciones raras: el Clipper detecta tu GPU, tus carpetas de clips (Medal y Razer Cortex) y empieza a trabajar.</p>
          </div>
          <ol className="grid gap-4">
            {PASOS.map((p) => (
              <li key={p.n} className="card flex gap-5 p-6">
                <span className="font-display text-[40px] leading-none font-extrabold text-red">{p.n}</span>
                <div>
                  <h3 className="text-[22px]">{p.titulo}</h3>
                  <p className="mt-1 text-[15px] text-muted">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* VANTS PC + Shield */}
      <section className="wrap grid gap-4 py-20 md:grid-cols-2">
        <div className="card p-8">
          <span className="grid size-11 place-items-center rounded-xl bg-red-soft text-red"><IcoPc /></span>
          <h2 className="mt-4 text-[32px]">Mejor con VANTS PC</h2>
          <p className="mt-2 text-muted">El launcher de VANTS trae el Clipper dentro y lo actualiza solo. Suma la voz «saca clip», la subida automática a la nube y a YouTube, y VANTS IA.</p>
          <a href="https://vants.cc/apps" className="btn-ghost mt-6">Conocer VANTS PC <IcoFlecha className="size-4" /></a>
        </div>
        <div className="card p-8">
          <span className="grid size-11 place-items-center rounded-xl bg-red-soft text-red"><IcoEscudo /></span>
          <h2 className="mt-4 text-[32px]">Seguro para competir</h2>
          <p className="mt-2 text-muted">Graba la pantalla como cualquier grabador de Windows: no lee la memoria del juego ni se inyecta en él. Cada instalador se publica con su suma SHA-256.</p>
          <Link href="/guia" className="btn-ghost mt-6">Ver requisitos <IcoFlecha className="size-4" /></Link>
        </div>
      </section>

      {/* Comunidad */}
      <section className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Comunidad</p>
            <h2 className="heading">Lo último en clips</h2>
          </div>
          <Link href="/comunidad" className="btn-ghost">Ver todos <IcoFlecha className="size-4" /></Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {comunidad.data?.slice(0, 6).map((c) => (
            <ClipCard key={c.id} titulo={c.titulo} juego={c.juego} autor={c.autor} miniatura={c.miniatura} video={c.video} creado={c.creado} />
          ))}
          {comunidad.isLoading && Array.from({ length: 3 }, (_, i) => <div key={i} className="card aspect-video animate-pulse" />)}
          {comunidad.isSuccess && comunidad.data.length === 0 && (
            <p className="card col-span-full p-8 text-center text-muted">Aún no hay clips públicos. ¡Sube el primero desde <Link href="/mis-clips" className="text-red">Mis clips</Link>!</p>
          )}
          {comunidad.isError && <p className="card col-span-full p-8 text-center text-muted">No se pudieron cargar los clips ahora mismo.</p>}
        </div>
      </section>

      {/* Llamada final */}
      <section className="wrap pt-20">
        <div className="relative overflow-hidden rounded-3xl border border-red/40 bg-[radial-gradient(circle_at_85%_20%,rgba(255,13,46,0.35),transparent_55%)] p-10 md:p-14">
          <h2 className="heading max-w-2xl">Tu próxima jugada merece quedarse</h2>
          <p className="sub">Descarga VANTS Clipper gratis y guarda tus mejores momentos con una tecla o con tu voz.</p>
          <Link href="/descargar" className="btn mt-8 text-[16px]"><IcoDescarga /> Descargar</Link>
        </div>
      </section>
    </>
  );
}
