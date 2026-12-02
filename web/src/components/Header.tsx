import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useSesion } from "../lib/sesion";
import { ECOSISTEMA } from "./Ecosistema";
import { IcoCerrar, IcoMenu } from "./Iconos";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/guia", label: "Guía" },
  { href: "/comunidad", label: "Comunidad" },
  { href: "/mis-clips", label: "Mis clips" },
];

export function Header() {
  const [ruta] = useLocation();
  const { sesion } = useSesion();
  const [abierto, setAbierto] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <div className="hidden border-b border-line/60 bg-carbon/80 sm:block">
        <div className="wrap flex h-8 items-center gap-5 text-[12px] text-dim">
          <span className="font-semibold tracking-wider text-muted uppercase">Ecosistema VANTS</span>
          {ECOSISTEMA.map((e) =>
            e.url ? (
              <a key={e.nombre} href={e.url} className="transition hover:text-white">{e.nombre}</a>
            ) : (
              <span key={e.nombre} className="text-dim/70" title={e.desc}>{e.nombre} · pronto</span>
            ),
          )}
        </div>
      </div>
      <div className="wrap flex h-16 items-center gap-6">
        <Link href="/" className="flex items-center gap-2.5 no-underline" onClick={() => setAbierto(false)}>
          <img src="/brand/vants-mark.png" alt="" className="size-8 object-contain" />
          <span className="font-display text-[22px] leading-none font-extrabold tracking-wide text-white uppercase">
            VANTS <span className="text-red">Clipper</span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`rounded-lg px-3 py-2 text-[14px] font-semibold no-underline transition ${ruta === n.href ? "bg-raise text-white" : "text-muted hover:text-white"}`}>
              {n.label === "Mis clips" && sesion ? `Mis clips · ${sesion.user.name || "Jugador"}` : n.label}
            </Link>
          ))}
          <Link href="/descargar" className="btn ml-2 min-h-10 px-4 py-2 text-[14px]">Descargar</Link>
        </nav>
        <button type="button" className="ml-auto rounded-lg p-2 text-muted md:hidden" aria-label={abierto ? "Cerrar menú" : "Abrir menú"} aria-expanded={abierto} onClick={() => setAbierto((v) => !v)}>
          {abierto ? <IcoCerrar className="size-6" /> : <IcoMenu className="size-6" />}
        </button>
      </div>
      {abierto && (
        <nav className="wrap grid gap-1 pb-4 md:hidden" aria-label="Móvil">
          {[...NAV, { href: "/descargar", label: "Descargar" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setAbierto(false)} className={`rounded-lg px-3 py-3 font-semibold no-underline ${ruta === n.href ? "bg-raise text-white" : "text-muted"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
