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
