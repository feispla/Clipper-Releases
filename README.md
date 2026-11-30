# VANTS Clipper — Descargas Oficiales (Windows)

Repositorio público de distribución de instaladores oficiales (`.exe`), checksums `SHA256SUMS.txt` y manifiestos **WinGet** de **VANTS Clipper** ([VANTS GAMES](https://vants.cc)).

> El código fuente permanece en el repositorio privado de la organización; aquí solo se publican los binarios firmados por hash SHA-256 para descarga pública, auto-actualización y WinGet.

---

## Instalación rápida en Windows (PowerShell)

```powershell
irm https://raw.githubusercontent.com/VANTSGAMES/VANTS-Clipper-Releases/main/install.ps1 | iex
```

También puedes descargar manualmente **`VANTS-Clipper-Setup-*.exe`** desde la sección [Releases](https://github.com/VANTSGAMES/VANTS-Clipper-Releases/releases/latest) o instalar FFmpeg (requerido para conversión 9:16, Instant Replay y Editor VALORANT):

```powershell
winget install Gyan.FFmpeg
```

---

## Comandos principales (tras instalar)

```powershell
# Diagnóstico completo (GPU, FFmpeg, Instant Replay F8, Medal localhost:12665, Editor VALORANT, SoundCloud)
VANTS-Clipper --chequeo

# Instant Replay estilo Medal (pulsa F8 para guardar los últimos 30s sin afectar FPS)
VANTS-Clipper --instant-replay --hotkey F8

# Disparar evento directo a tu Medal Desktop instalado (requiere MEDAL_PUBLIC_KEY)
VANTS-Clipper --medal-event 1 --event-name "Ace VALORANT" --duration 30 --delay-ms 5000

# Editar 1 clip o crear montaje VALORANT sincronizado al beat (RGB split + flash + zoom + outro VANTS)
VANTS-Clipper --edit-valorant "clip.mp4" --music "musica_clips\beat.mp3" --formato 16:9 --autor "@FEISS"
VANTS-Clipper --montaje-valorant "$env:USERPROFILE\Videos\Medal\Clips" --music "musica_clips\beat.mp3" --formato 16:9 --autor "@FEISS"

# Créditos SoundCloud oEmbed (sin API key)
VANTS-Clipper --soundcloud-info "https://soundcloud.com/forss/flickermood"
```

---

## Ecosistema VANTS GAMES

- **Web oficial:** https://vants.cc
- **Soporte e incidencias:** https://github.com/VANTSGAMES/VANTS-Clipper-Releases/issues
- **Privacidad:** https://vants.cc/privacidad
