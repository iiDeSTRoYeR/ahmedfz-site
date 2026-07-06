# ahmedfz.com

Personal portfolio of **Ahmed Fayez Ahmed Mohamed** — Engineering Team Lead & Senior Full-Stack Software Engineer.

A zero-build static site (plain HTML/CSS/JS) themed as a subtle homage to Assassin's Creed: Animus boot screen, memory-sequence timeline, skill synchronization bars, Eagle Vision mode, and a few Brotherhood secrets.

Fully bilingual: the ع / EN button in the nav switches between English (LTR, Cinzel/Space Grotesk) and Arabic (RTL, Amiri/Tajawal). English strings live in `index.html`; Arabic strings live in `js/i18n.js` keyed by `data-i18n` attributes. The choice persists in `localStorage`.

## 🗡️ Easter eggs

| Secret | Trigger |
|---|---|
| Leap of Faith | Konami code: `↑ ↑ ↓ ↓ ← → ← → B A` (any keyboard layout), or tap the nav emblem 5× quickly |
| Soundtrack (Ezio's Family) | Type `ezio` anywhere, or the equalizer button in the nav |
| Eagle Vision | Press `V`, or the eye button in the nav |
| The Creed | Click the footer quote three times; hover it for the Italian |
| Dev console | Open it. |

## 🎵 Soundtrack

The music player plays `assets/audio/ezios-family.mp3` (Ezio's Family — Assassin's Creed Rogue version, owner-provided copy). The track is © Ubisoft/its composers; it is served here for personal-portfolio ambiance only. If the file is removed, the player degrades gracefully with a hint toast.

## 🚀 Deploy (GitHub Pages)

No build step. The repo is served as-is:

1. **Settings → Pages → Source**: `Deploy from a branch`, branch `main`, folder `/ (root)`.
2. `CNAME` already points to `ahmedfz.com`. In your DNS provider, add:
   - `A` records for the apex (`ahmedfz.com`) → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` → `<username>.github.io`
3. Enable **Enforce HTTPS** once the certificate is issued.

> Note: GitHub Pages on a **private** repo requires GitHub Pro. On a free plan, make the repo public to publish.

## 🧰 Local development

Any static server works:

```sh
python3 -m http.server 8000
# → http://localhost:8000
```

## Structure

```
index.html          single-page site
css/style.css       Animus theme, animations, responsive + reduced-motion
js/main.js          particles, typewriter, reveals, counters, easter eggs
assets/             favicon, CV pdf, audio drop-in folder
CNAME               custom domain (ahmedfz.com)
.nojekyll           serve files as-is (skip Jekyll)
```
