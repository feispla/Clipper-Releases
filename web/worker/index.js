// VANTS Clipper · Web (https://clipper.vants.cc)
// -----------------------------------------------------------------------------
// - Sirve la SPA (React + Vite) desde el binding ASSETS, con cabeceras de seguridad.
// - /api/* es un proxy de MISMO ORIGEN hacia los Workers de VANTS por Service Binding,
//   así la web no necesita CORS en int.vants.cc ni en clips.vants.cc:
//     /api/int/<ruta>   → vants-integraciones (solo las rutas de la lista)
//     /api/clips/<ruta> → vants-clipper-cloud  (/v1/<ruta>)
// - No guarda datos ni credenciales: reenvía el token de sesión de VANTS que manda el navegador.

const INT_BASE = 'https://int.vants.cc';
const CLIPS_BASE = 'https://clips.vants.cc';

/** Rutas de int.vants.cc que la web puede usar (método + ruta exacta). */
export const RUTAS_INT = new Set([
  'POST /auth/email/start',
  'POST /auth/email/verify',
  'GET /clips/comunidad',
  'GET /descargas',
  'GET /youtube/estado',
  'GET /membresia',
]);

/** Rutas de clips.vants.cc (prefijo /v1 implícito). */
export function rutaClipsPermitida(metodo, ruta) {
  if (ruta === '/clips') return metodo === 'GET' || metodo === 'PUT' || metodo === 'POST';
  if (/^\/clips\/[a-f0-9]{32}$/.test(ruta)) return metodo === 'DELETE';
  if (/^\/clips\/[a-f0-9]{32}\/mini$/.test(ruta)) return metodo === 'PUT';
  return false;
}

const CABECERAS_REENVIO = ['authorization', 'content-type', 'content-length', 'range', 'accept', 'user-agent', 'x-clip-titulo', 'x-clip-juego', 'x-clip-publico', 'x-clip-dur'];

export const SEGURIDAD = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'cross-origin-opener-policy': 'same-origin',
  'content-security-policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: https:",
    "media-src 'self' blob: https://clips.vants.cc https://int.vants.cc",
    "connect-src 'self'",
    'frame-src https://www.youtube.com https://www.youtube-nocookie.com https://clips.twitch.tv https://player.twitch.tv https://player.kick.com',
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ].join('; '),
};

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

function conSeguridad(res) {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(SEGURIDAD)) r.headers.set(k, v);
  return r;
}

async function reenviar(req, binding, destino) {
  const h = new Headers();
  for (const k of CABECERAS_REENVIO) {
    const v = req.headers.get(k);
    if (v) h.set(k, v);
  }
  // La IP real del visitante para los límites de int.vants.cc (OTP por correo).
  const ip = req.headers.get('cf-connecting-ip');
  if (ip) h.set('x-forwarded-for', ip);
  const conCuerpo = !['GET', 'HEAD'].includes(req.method);
  const init = { method: req.method, headers: h, body: conCuerpo ? req.body : undefined };
  if (conCuerpo) init.duplex = 'half';
  let r;
  try {
    r = binding ? await binding.fetch(new Request(destino, init)) : await fetch(destino, init);
  } catch {
    return json({ ok: false, error: 'servicio_no_disponible' }, 502);
  }
  const out = new Headers();
  for (const k of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'cache-control']) {
    const v = r.headers.get(k);
    if (v) out.set(k, v);
  }
  if (!out.has('cache-control')) out.set('cache-control', 'no-store');
  // Nunca se reenvía Set-Cookie: la web usa solo el token de acceso (no cookies de otros dominios).
  return new Response(r.body, { status: r.status, headers: out });
}

export async function rutasApi(req, env, url) {
  const p = url.pathname;
  if (p === '/api/salud') return json({ ok: true, servicio: 'vants-clipper-web', int: !!env.INT, clips: !!env.CLIPS });
  if (p.startsWith('/api/int/')) {
    const ruta = p.slice('/api/int'.length);
    if (!RUTAS_INT.has(`${req.method} ${ruta}`)) return json({ ok: false, error: 'no_encontrado' }, 404);
    return reenviar(req, env.INT, INT_BASE + ruta + url.search);
  }
  if (p.startsWith('/api/clips/')) {
    const ruta = p.slice('/api/clips'.length);
    if (!rutaClipsPermitida(req.method, ruta)) return json({ ok: false, error: 'no_encontrado' }, 404);
    return reenviar(req, env.CLIPS, CLIPS_BASE + '/v1' + ruta + url.search);
  }
  return json({ ok: false, error: 'no_encontrado' }, 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) return conSeguridad(await rutasApi(req, env, url));
    // SPA: ASSETS sirve index.html en cualquier ruta (not_found_handling = single-page-application).
    return conSeguridad(await env.ASSETS.fetch(req));
  },
};
