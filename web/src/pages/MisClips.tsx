import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { ErrorApi, api, JUEGOS, MAX_MB, mensajeError, subirClip, validarVideo } from "../lib/api";
import { useSesion } from "../lib/sesion";
import { ClipCard } from "../components/ClipCard";
import { IcoNube } from "../components/Iconos";

function Entrar() {
  const { entrar } = useSesion();
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [enviado, setEnviado] = useState(false);
  const enviar = useMutation({ mutationFn: () => api.enviarCodigo(email.trim()), onSuccess: () => setEnviado(true) });
  const verificar = useMutation({ mutationFn: () => api.verificarCodigo(email.trim(), codigo.trim()), onSuccess: entrar });
  const error = enviar.error || verificar.error;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!enviado) enviar.mutate();
    else verificar.mutate();
  };

  return (
    <div className="card mx-auto mt-10 max-w-md p-8">
      <span className="grid size-11 place-items-center rounded-xl bg-red-soft text-red"><IcoNube /></span>
      <h2 className="mt-4 text-[28px]">Entra con tu cuenta de VANTS</h2>
      <p className="mt-2 text-[15px] text-muted">La misma de vants.cc y VANTS PC. Te enviamos un código de 6 dígitos a tu correo.</p>
      <form className="mt-6 grid gap-3" onSubmit={onSubmit}>
        <label className="grid gap-1.5 text-[13px] font-semibold text-muted">
          Correo electrónico
          <input className="input" type="email" required autoComplete="email" value={email} disabled={enviado} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
        </label>
        {enviado && (
          <label className="grid gap-1.5 text-[13px] font-semibold text-muted">
            Código de 6 dígitos
            <input className="input font-mono tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))} autoFocus />
          </label>
        )}
        {error && <p className="text-[14px] text-red" role="alert">{mensajeError(error)}</p>}
        <button className="btn mt-1" disabled={enviar.isPending || verificar.isPending}>
          {!enviado ? (enviar.isPending ? "Enviando…" : "Enviar código") : verificar.isPending ? "Comprobando…" : "Entrar"}
        </button>
        {enviado && (
          <button type="button" className="text-[13px] text-dim hover:text-white" onClick={() => { setEnviado(false); setCodigo(""); verificar.reset(); }}>
            Usar otro correo
          </button>
        )}
      </form>
    </div>
  );
}

function Subir({ token, alTerminar, alCaducar }: { token: string; alTerminar: () => void; alCaducar: () => void }) {
  const archivo = useRef<HTMLInputElement>(null);
  const [f, setF] = useState<File | null>(null);
  const [titulo, setTitulo] = useState("");
  const [juego, setJuego] = useState("valorant");
  const [publico, setPublico] = useState(true);
  const [progreso, setProgreso] = useState(0);
  const [aviso, setAviso] = useState<{ texto: string; ok: boolean } | null>(null);

  const subir = useMutation({
    mutationFn: () => subirClip(token, f!, { titulo: titulo || f!.name.replace(/\.[^.]+$/, ""), juego, publico }, setProgreso),
    onSuccess: () => {
      setF(null); setTitulo(""); setProgreso(0);
      if (archivo.current) archivo.current.value = "";
      setAviso({ texto: "Clip subido a la nube de VANTS.", ok: true });
      alTerminar();
    },
    onError: (e) => { if (e instanceof ErrorApi && e.estado === 401) alCaducar(); },
  });

  const elegir = (file: File | undefined) => {
    setAviso(null); subir.reset();
    if (!file) return setF(null);
    const err = validarVideo(file);
    if (err) { setF(null); setAviso({ texto: err, ok: false }); return; }
    setF(file);
    if (!titulo) setTitulo(file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 100));
  };

  return (
    <form className="card grid gap-4 p-6 md:grid-cols-[1.2fr_1fr]" onSubmit={(e) => { e.preventDefault(); if (f) subir.mutate(); }}>
      <label
        className="grid min-h-40 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line bg-carbon p-6 text-center transition hover:border-red/60"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); elegir(e.dataTransfer.files[0]); }}
      >
        <input ref={archivo} type="file" accept="video/mp4,video/webm,video/quicktime,video/x-matroska,.mkv,.mov" className="sr-only" onChange={(e) => elegir(e.target.files?.[0])} />
        <span>
          <IcoNube className="mx-auto size-8 text-red" />
          <span className="mt-2 block font-semibold text-white">{f ? f.name : "Arrastra tu clip o pulsa para elegirlo"}</span>
          <span className="mt-1 block text-[13px] text-dim">{f ? `${(f.size / 1048576).toFixed(1)} MB` : `MP4, WebM, MOV o MKV · hasta ${MAX_MB} MB`}</span>
        </span>
      </label>
      <div className="grid content-start gap-3">
        <label className="grid gap-1.5 text-[13px] font-semibold text-muted">
          Título
          <input className="input" maxLength={100} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ace en Ascent" />
        </label>
        <label className="grid gap-1.5 text-[13px] font-semibold text-muted">
          Juego
          <select className="input" value={juego} onChange={(e) => setJuego(e.target.value)}>
            {Object.entries(JUEGOS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-[14px] text-muted">
          <input type="checkbox" checked={publico} onChange={(e) => setPublico(e.target.checked)} className="size-4 accent-red" />
          Mostrar en la comunidad
        </label>
        {subir.isPending && (
          <div className="h-2 overflow-hidden rounded-full bg-raise" role="progressbar" aria-valuenow={Math.round(progreso * 100)} aria-valuemin={0} aria-valuemax={100}>
            <span className="block h-full bg-red transition-[width]" style={{ width: `${Math.max(4, progreso * 100)}%` }} />
          </div>
        )}
        {subir.error ? <p className="text-[14px] text-red" role="status">{mensajeError(subir.error)}</p> : aviso && <p className={`text-[14px] ${aviso.ok ? "text-green" : "text-red"}`} role="status">{aviso.texto}</p>}
        <button className="btn" disabled={!f || subir.isPending}>{subir.isPending ? `Subiendo… ${Math.round(progreso * 100)}%` : "Subir a la nube"}</button>
      </div>
    </form>
  );
}

export function MisClips() {
  const { sesion, salir } = useSesion();
  const qc = useQueryClient();
  const token = sesion?.token ?? "";
  const clips = useQuery({ queryKey: ["mis-clips", token], queryFn: () => api.misClips(token), enabled: !!sesion });
  const borrar = useMutation({
    mutationFn: (id: string) => api.borrarClip(token, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mis-clips"] }),
  });
  const caducada = clips.error instanceof ErrorApi && clips.error.estado === 401;

  return (
    <div className="wrap py-16">
      <p className="eyebrow">Nube VANTS</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="heading">Mis clips</h1>
        {sesion && (
          <div className="flex items-center gap-3 text-[14px] text-muted">
            <span>{sesion.user.name || sesion.user.email}</span>
            <button type="button" className="btn-ghost min-h-9 px-3 py-1.5 text-[13px]" onClick={() => { salir(); qc.removeQueries({ queryKey: ["mis-clips"] }); }}>Salir</button>
          </div>
        )}
      </div>
      <p className="sub">Tus clips en clips.vants.cc. También aparecen en tu perfil de vants.cc y, desde VANTS PC, puedes publicarlos en YouTube.</p>

      {!sesion || caducada ? (
        <>
          {caducada && <p className="mt-6 text-center text-[14px] text-red">Tu sesión caducó. Vuelve a entrar.</p>}
          <Entrar />
        </>
      ) : (
        <>
          <div className="mt-8"><Subir token={token} alTerminar={() => qc.invalidateQueries({ queryKey: ["mis-clips"] })} alCaducar={salir} /></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clips.data?.map((c) => (
              <ClipCard key={c.id} titulo={c.titulo} juego={c.juego} miniatura={c.miniatura} video={c.video} creado={c.creado}
                autor={c.publico ? "Público" : "Privado"}
                extra={
                  <button type="button" className="rounded-lg px-2 py-1 text-[12px] text-dim hover:bg-raise hover:text-red" disabled={borrar.isPending}
                    onClick={() => { if (confirm(`¿Borrar «${c.titulo || "Clip"}» de la nube? No se puede deshacer.`)) borrar.mutate(c.id); }}>
                    Borrar
                  </button>
                } />
            ))}
            {clips.isLoading && Array.from({ length: 3 }, (_, i) => <div key={i} className="card aspect-video animate-pulse" />)}
            {clips.isSuccess && clips.data.length === 0 && (
              <p className="card col-span-full p-10 text-center text-muted">Aún no tienes clips en la nube. Sube uno arriba o actívalo en VANTS PC › Clips PC › Subida automática.</p>
            )}
            {clips.isError && !caducada && <p className="card col-span-full p-10 text-center text-muted">{mensajeError(clips.error)}</p>}
            {borrar.isError && <p className="col-span-full text-[14px] text-red">{mensajeError(borrar.error)}</p>}
          </div>
        </>
      )}
    </div>
  );
}
