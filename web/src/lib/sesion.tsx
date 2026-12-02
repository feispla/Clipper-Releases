import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Sesion } from "./api";

/** Sesión de VANTS (la misma cuenta de vants.cc y VANTS PC). Solo vive en este navegador. */
const CLAVE = "vants_clipper_sesion_v1";

function leer(): Sesion | null {
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || "null") as Sesion | null;
    return s && s.token && s.expira > Date.now() ? s : null;
  } catch {
    return null;
  }
}

interface Ctx {
  sesion: Sesion | null;
  entrar: (s: Sesion) => void;
  salir: () => void;
}
const SesionCtx = createContext<Ctx>({ sesion: null, entrar: () => {}, salir: () => {} });

export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(leer);
  const entrar = useCallback((s: Sesion) => {
    try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch { /* modo privado */ }
    setSesion(s);
  }, []);
  const salir = useCallback(() => {
    try { localStorage.removeItem(CLAVE); } catch { /* modo privado */ }
    setSesion(null);
  }, []);
  const v = useMemo(() => ({ sesion, entrar, salir }), [sesion, entrar, salir]);
  return <SesionCtx.Provider value={v}>{children}</SesionCtx.Provider>;
}

export const useSesion = () => useContext(SesionCtx);
