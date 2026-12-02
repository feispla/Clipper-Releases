import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, fechaCorta, mb, type Release } from "../lib/api";
import { IcoDescarga, IcoExterno, IcoPc, IcoReplay } from "../components/Iconos";

function Tarjeta({ titulo, desc, rel, icono, destacado, cargando }: { titulo: string; desc: string; rel: Release | null | undefined; icono: React.ReactNode; destacado?: boolean; cargando: boolean }) {
  return (
    <div className={`card flex flex-col p-7 ${destacado ? "border-red/60 shadow-xl shadow-red/10" : ""}`}>
      <div className="flex items-center justify-between">
        <span className="grid size-11 place-items-center rounded-xl bg-red-soft text-red">{icono}</span>
        {destacado && <span className="chip border-red/50 text-red">Recomendado</span>}
      </div>
      <h2 className="mt-4 text-[30px]">{titulo}</h2>
      <p className="mt-2 flex-1 text-muted">{desc}</p>
      {rel ? (
        <>
          <p className="mt-5 text-[13px] text-dim">Versión {rel.version} · {fechaCorta(rel.fecha)}{rel.bytes ? ` · ${mb(rel.bytes)}` : ""}</p>
          <a href={rel.url} className="btn mt-3"><IcoDescarga /> Descargar {rel.archivo}</a>
          <div className="mt-3 flex flex-wrap gap-4 text-[13px]">
            {rel.sha256_url && <a href={rel.sha256_url} className="text-muted hover:text-white">Suma SHA-256</a>}
            <a href={rel.notas_url} className="inline-flex items-center gap-1 text-muted hover:text-white">Notas de la versión <IcoExterno className="size-3.5" /></a>
          </div>
        </>
      ) : (
        <p className="mt-5 text-[14px] text-dim">{cargando ? "Buscando la última versión…" : "No se pudo consultar la última versión. Inténtalo en un momento."}</p>
      )}
    </div>
  );
}

export function Descargar() {
  const q = useQuery({ queryKey: ["descargas"], queryFn: api.descargas, staleTime: 300_000 });
  const [copiado, setCopiado] = useState(false);
  const winget = "winget install VANTSGAMES.VANTSClipper";
  return (
    <div className="wrap py-16">
      <p className="eyebrow">Descargar</p>
      <h1 className="heading">VANTS Clipper para Windows</h1>
      <p className="sub">Gratis. Windows 10 u 11 de 64 bits. Elige VANTS PC si quieres todo integrado, o el Clipper suelto si solo quieres grabar.</p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Tarjeta destacado titulo="VANTS PC" icono={<IcoPc />} rel={q.data?.pc} cargando={q.isLoading}
          desc="El launcher de VANTS con el Clipper dentro: voz «saca clip», subida automática a la nube y YouTube, torneos, ranking y VANTS Shield. Se actualiza solo." />
        <Tarjeta titulo="Clipper suelto" icono={<IcoReplay />} rel={q.data?.clipper} cargando={q.isLoading}
          desc="Solo el grabador: Instant Replay con F8, 9:16 automático, montajes de VALORANT e integración con Medal." />
      </div>

      <div className="card mt-6 flex flex-wrap items-center gap-4 p-6">
        <div className="flex-1">
          <h2 className="text-[22px]">Con WinGet</h2>
          <p className="mt-1 text-[14px] text-muted">Desde PowerShell o la Terminal de Windows.</p>
        </div>
        <code className="rounded-lg border border-line bg-carbon px-4 py-2.5 font-mono text-[14px] text-white">{winget}</code>
        <button type="button" className="btn-ghost" onClick={() => { void navigator.clipboard?.writeText(winget).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }); }}>
          {copiado ? "Copiado" : "Copiar"}
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ["FFmpeg", "Necesario para Instant Replay y el 9:16. Si no lo tienes: winget install Gyan.FFmpeg"],
          ["GPU", "Usa NVENC (NVIDIA), AMF (AMD) o Quick Sync (Intel). Sin GPU compatible, graba con el procesador."],
          ["Verificado", "Cada versión se publica con su suma SHA-256 en GitHub (feispla/Vants-Releases)."],
        ].map(([t, d]) => (
          <div key={t} className="card p-5">
            <h3 className="text-[18px]">{t}</h3>
            <p className="mt-1 text-[14px] text-muted">{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
