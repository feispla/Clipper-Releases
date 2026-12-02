import { useState } from "react";
import { fechaCorta, nombreJuego } from "../lib/api";
import { IcoPlay } from "./Iconos";

/** Tarjeta de clip: miniatura y, al pulsar, el vídeo (clips.vants.cc admite saltar con Range). */
export function ClipCard({ titulo, juego, autor, miniatura, video, creado, extra }: {
  titulo: string | null; juego: string | null; autor?: string | null; miniatura: string | null; video: string | null; creado: string | null; extra?: React.ReactNode;
}) {
  const [ver, setVer] = useState(false);
  return (
    <article className="card group overflow-hidden">
      <div className="relative aspect-video bg-raise">
        {ver && video ? (
          <video src={video} poster={miniatura || undefined} controls autoPlay playsInline className="size-full bg-black object-contain" />
        ) : (
          <button type="button" onClick={() => setVer(true)} disabled={!video} className="relative block size-full" aria-label={`Ver ${titulo || "clip"}`}>
            {miniatura ? (
              <img src={miniatura} alt="" loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-[1.03]" />
            ) : (
              <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,rgba(255,13,46,0.25),transparent_60%)]">
                <img src="/brand/vants-mark.png" alt="" className="size-12 opacity-40" />
              </div>
            )}
            <span className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/30">
              <span className="grid size-12 place-items-center rounded-full bg-red/90 text-white shadow-lg shadow-red/30"><IcoPlay className="size-5" /></span>
            </span>
          </button>
        )}
        <span className="chip absolute top-2 left-2 border-black/40 bg-black/60 text-white">{nombreJuego(juego)}</span>
      </div>
      <div className="flex items-start gap-3 p-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-sans text-[15px] font-semibold tracking-normal normal-case">{titulo || "Clip"}</h3>
          <p className="mt-1 truncate text-[13px] text-dim">{[autor, fechaCorta(creado)].filter(Boolean).join(" · ")}</p>
        </div>
        {extra}
      </div>
    </article>
  );
}
