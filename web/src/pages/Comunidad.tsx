import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { api, JUEGOS } from "../lib/api";
import { ClipCard } from "../components/ClipCard";

export function Comunidad() {
  const [juego, setJuego] = useState("");
  const q = useQuery({ queryKey: ["comunidad", juego], queryFn: () => api.comunidad(juego || undefined) });
  return (
    <div className="wrap py-16">
      <p className="eyebrow">Comunidad</p>
      <h1 className="heading">Clips de la comunidad</h1>
      <p className="sub">Los clips públicos que suben los jugadores de VANTS desde VANTS PC, el Clipper y vants.cc.</p>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por juego">
        {[["", "Todos"], ...Object.entries(JUEGOS).filter(([k]) => k !== "otro")].map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={juego === k} onClick={() => setJuego(k)}
            className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition ${juego === k ? "border-red bg-red text-white" : "border-line bg-card text-muted hover:text-white"}`}>
            {n}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {q.data?.map((c) => <ClipCard key={c.id} titulo={c.titulo} juego={c.juego} autor={c.autor} miniatura={c.miniatura} video={c.video} creado={c.creado} />)}
        {q.isLoading && Array.from({ length: 6 }, (_, i) => <div key={i} className="card aspect-video animate-pulse" />)}
        {q.isSuccess && q.data.length === 0 && (
          <p className="card col-span-full p-10 text-center text-muted">
            No hay clips públicos {juego ? `de ${JUEGOS[juego]} ` : ""}todavía. <Link href="/mis-clips" className="text-red">Sube el tuyo</Link>.
          </p>
        )}
        {q.isError && <p className="card col-span-full p-10 text-center text-muted">No se pudieron cargar los clips. Inténtalo en un momento.</p>}
      </div>
    </div>
  );
}
