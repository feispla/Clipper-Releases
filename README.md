# VANTS Clipper Cloud

Almacenamiento oficial de los clips de **VANTS Clipper** y **VANTS PC** en Cloudflare: **https://clips.vants.cc**.

- Worker `vants-clipper-cloud` (`src/index.js`), sin `workers.dev`, solo en el dominio oficial.
- Vídeos en Cloudflare KV en trozos de 20 MB (máx. 95 MB por clip) y ficha en D1 (`integ_clips`), **el mismo almacén** que usa `int.vants.cc`: los clips aparecen en «Mis clips» de vants.cc y se pueden publicar en YouTube sin volver a subirlos.
- Identidad: el token de VANTS se valida contra `vants-integraciones` por *service binding* (ruta interna sin acceso público).
- Reproducción con `Range` (vídeo con avance/retroceso) y miniaturas JPEG/PNG/WebP.

| Método | Ruta | Uso |
| --- | --- | --- |
| `GET` | `/salud` | Estado del servicio |
| `PUT`/`POST` | `/v1/clips?titulo=…&juego=…` | Subir un clip (cuerpo = vídeo MP4/WebM/MOV/MKV). También acepta cabeceras `x-clip-titulo`, `x-clip-juego` |
| `PUT` | `/v1/clips/:id/mini` | Subir la miniatura |
| `GET` | `/v1/clips` | Tus clips |
| `DELETE` | `/v1/clips/:id` | Borrar un clip tuyo |
| `GET`/`HEAD` | `/v1/archivo/:id` | Vídeo (enlace no listado: id aleatorio de 128 bits) |
| `GET` | `/v1/mini/:id` | Miniatura |

Límite: 30 subidas al día por cuenta. Todas las rutas `/v1/clips` requieren `Authorization: Bearer <token VANTS>`.

```bash
npm test          # pruebas (node:test)
npx wrangler deploy
```

El despliegue automático (`.github/workflows/deploy.yml`) se ejecuta al cambiar `src/` en `main` y necesita los secrets `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en este repositorio.

---

# VANTS Clipper — Official Windows Releases

Official public distribution repository for **VANTS Clipper** Windows installers (`VANTS-Clipper-Setup-*.exe`), `SHA256SUMS.txt` checksums, and **Windows Package Manager (WinGet)** manifests by [VANTS GAMES](https://vants.cc).

> Source code is maintained in a private repository under the `VANTSGAMES` organization. This public repository distributes only verified compiled Windows installers and checksums.

---

## Quick Install (Windows PowerShell)

```powershell
irm https://raw.githubusercontent.com/feispla/Clipper-Releases/main/install.ps1 | iex
```

Or download **`VANTS-Clipper-Setup-*.exe`** (Inno Setup installer) directly from [Releases](https://github.com/feispla/Clipper-Releases/releases/latest).

## WinGet (Windows Package Manager)

```powershell
winget install VANTSGAMES.VANTSClipper
```

Optional dependency (FFmpeg for 9:16 vertical export, Instant Replay, and VALORANT montage editor):

```powershell
winget install Gyan.FFmpeg
```

## Key Features

- **Instant Replay (F8):** anti-cheat-safe circular video buffer for competitive gaming.
- **Medal Auto-Clipping:** local Medal API integration (`localhost:12665`).
- **VALORANT Beat-Sync Montage Editor:** automated highlight compilation and 9:16 YouTube Shorts / TikTok export.
- **SoundCloud Audio Mixing:** background track integration for montages.
- **SHA-256 Verification:** every release includes `SHA256SUMS.txt` verified automatically by `install.ps1`.

## Support, License & Privacy

- **Publisher:** VANTS GAMES ([https://vants.cc](https://vants.cc))
- **Support / Bug Reports:** [GitHub Issues](https://github.com/feispla/Clipper-Releases/issues)
- **Privacy Policy:** [https://vants.cc/privacidad](https://vants.cc/privacidad)
- **License:** MIT
