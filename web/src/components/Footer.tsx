import { Link } from "wouter";
import { ECOSISTEMA } from "./Ecosistema";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-carbon">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <img src="/brand/vants-mark.png" alt="" className="size-8 object-contain" />
            <span className="font-display text-[20px] font-extrabold tracking-wide text-white uppercase">VANTS <span className="text-red">Clipper</span></span>
          </div>
          <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-dim">
            Instant Replay, comando de voz y clips en la nube para jugadores de VANTS GAMES. Gratis para Windows.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-[15px]">Clipper</h3>
          <ul className="grid gap-2 text-[14px] text-muted">
            <li><Link href="/descargar" className="hover:text-white">Descargar</Link></li>
            <li><Link href="/guia" className="hover:text-white">Guía de uso</Link></li>
            <li><Link href="/comunidad" className="hover:text-white">Clips de la comunidad</Link></li>
            <li><Link href="/mis-clips" className="hover:text-white">Mis clips en la nube</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-[15px]">Ecosistema VANTS</h3>
          <ul className="grid gap-2 text-[14px] text-muted">
            {ECOSISTEMA.map((e) => (
              <li key={e.nombre}>
                {e.url ? <a href={e.url} className="hover:text-white">{e.nombre}</a> : <span className="text-dim">{e.nombre}</span>}
                <span className="block text-[12px] text-dim">{e.desc}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line/70">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-5 text-[12px] text-dim">
          <span>© {new Date().getFullYear()} VANTS GAMES</span>
          <span className="flex gap-4">
            <a href="https://vants.cc/privacidad" className="hover:text-white">Privacidad</a>
            <a href="https://vants.cc/terminos" className="hover:text-white">Términos</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
