/** API de la web de VANTS Clipper. Todo va por /api (mismo origen; el Worker lo reenvía a VANTS). */

export const JUEGOS: Record<string, string> = {
  valorant: "VALORANT",
  cs2: "Counter-Strike 2",
  fortnite: "Fortnite",
  lol: "League of Legends",
  warzone: "Warzone",
  fc27: "EA SPORTS FC",
  freefire: "Free Fire",
  wildrift: "Wild Rift",
  mlbb: "Mobile Legends",
  otro: "Otro juego",
};

export const nombreJuego = (j: string | null | undefined) => (j && JUEGOS[j]) || "Gaming";

export interface Release {
  version: string;
  tag: string;
  fecha: string | null;
  archivo: string;
  url: string;
  bytes: number | null;
  sha256_url: string | null;
  notas_url: string;
}
export interface Descargas {
  pc: Release | null;
  clipper: Release | null;
  android: Release | null;
}

export interface ClipComunidad {
  id: string;
  titulo: string | null;
  juego: string | null;
  autor: string | null;
  miniatura: string | null;
  video: string | null;
  url: string;
  creado: string | null;
}

export interface MiClip {
  id: string;
  titulo: string | null;
  juego: string | null;
  video: string;
  miniatura: string | null;
  publico: number;
  creado: string;
}

export interface Usuario {
  name?: string;
  email?: string;
  nick?: string;
  picture?: string;
}
export interface Sesion {
  token: string;
  user: Usuario;
  expira: number;
}

export class ErrorApi extends Error {
  constructor(public codigo: string, public estado: number) {
    super(codigo);
  }
}

async function pedir<T>(ruta: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  if (token) headers.set("authorization", "Bearer " + token);
  let res: Response;
  try {
    res = await fetch(ruta, { ...init, headers });
  } catch {
    throw new ErrorApi("red_no_disponible", 0);
  }
  const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string } & T;
  if (!res.ok || j.ok === false) throw new ErrorApi(j.error || "http_" + res.status, res.status);
  return j;
}

export const api = {
  descargas: () => pedir<Descargas & { ok: boolean }>("/api/int/descargas"),
  comunidad: (juego?: string) =>
    pedir<{ clips: ClipComunidad[] }>("/api/int/clips/comunidad" + (juego ? "?juego=" + encodeURIComponent(juego) : "")).then((r) => r.clips.filter((c) => c.video)),
  enviarCodigo: (email: string) =>
    pedir<{ enviado: boolean }>("/api/int/auth/email/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) }),
  verificarCodigo: async (email: string, code: string): Promise<Sesion> => {
    const r = await pedir<{ access_token: string; expires_in?: number; user: Usuario }>("/api/int/auth/email/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    return { token: r.access_token, user: r.user || {}, expira: Date.now() + (r.expires_in || 3600) * 1000 };
  },
  misClips: (token: string) => pedir<{ clips: MiClip[] }>("/api/clips/clips", {}, token).then((r) => r.clips),
  borrarClip: (token: string, id: string) => pedir<{ ok: boolean }>("/api/clips/clips/" + id, { method: "DELETE" }, token),
};

const MIME: Record<string, string> = { mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", mov: "video/quicktime", mkv: "video/x-matroska" };
export const MAX_MB = 95;

/** Valida el archivo antes de subirlo. Devuelve un mensaje de error o null. */
export function validarVideo(f: File): string | null {
  const ext = f.name.split(".").pop()?.toLowerCase() || "";
  if (!MIME[ext]) return "Formato no admitido. Usa MP4, WebM, MOV o MKV.";
  if (f.size === 0) return "El archivo está vacío.";
  if (f.size > MAX_MB * 1024 * 1024) return `El clip pesa ${(f.size / 1048576).toFixed(0)} MB; el máximo es ${MAX_MB} MB.`;
  return null;
}

/** Sube un clip con progreso (XHR: fetch no informa del progreso de subida). */
export function subirClip(
  token: string,
  f: File,
  datos: { titulo: string; juego: string; publico: boolean },
  alProgreso: (p: number) => void,
): Promise<{ id: string; video: string }> {
  const ext = f.name.split(".").pop()?.toLowerCase() || "mp4";
  const q = new URLSearchParams({ titulo: datos.titulo.slice(0, 100), juego: datos.juego, publico: datos.publico ? "1" : "0", origen: "clipper-web", ext });
  return new Promise((ok, mal) => {
    const x = new XMLHttpRequest();
    x.open("PUT", "/api/clips/clips?" + q.toString());
    x.setRequestHeader("authorization", "Bearer " + token);
    x.setRequestHeader("content-type", MIME[ext] || "video/mp4");
    x.upload.onprogress = (e) => e.lengthComputable && alProgreso(e.loaded / e.total);
    x.onload = () => {
      let j: { ok?: boolean; error?: string; id?: string; video?: string } = {};
      try { j = JSON.parse(x.responseText); } catch { /* respuesta vacía */ }
      if (x.status >= 200 && x.status < 300 && j.ok && j.id && j.video) ok({ id: j.id, video: j.video });
      else mal(new ErrorApi(j.error || "http_" + x.status, x.status));
    };
    x.onerror = () => mal(new ErrorApi("red_no_disponible", 0));
    x.send(f);
  });
}

export const ERRORES: Record<string, string> = {
  red_no_disponible: "Sin conexión con VANTS. Revisa tu internet.",
  sin_sesion: "Tu sesión caducó. Vuelve a entrar.",
  clip_demasiado_grande: `El clip supera los ${MAX_MB} MB.`,
  formato_no_admitido: "Formato de vídeo no admitido.",
  demasiadas_subidas: "Llegaste al límite de subidas de hoy (30). Vuelve mañana.",
  email_invalido: "Ese correo no parece válido.",
  codigo_invalido: "El código no es válido.",
  codigo_incorrecto: "El código no es correcto.",
  codigo_expirado: "El código caducó. Pide uno nuevo.",
  demasiados_intentos: "Demasiados intentos. Espera unos minutos.",
};
export const mensajeError = (e: unknown) => (e instanceof ErrorApi ? ERRORES[e.codigo] || `Algo falló (${e.codigo}).` : "Algo falló. Inténtalo de nuevo.");

export const fechaCorta = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
};
export const mb = (b: number | null | undefined) => (b ? (b / 1048576).toFixed(0) + " MB" : "");
