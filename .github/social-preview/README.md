# Social preview

The GitHub **social preview** card — the image shown when this repo's link is
shared on social media, chat, or link unfurls. It mirrors the app's
"ethereal-glass / aurora" design system.

![World Weather social preview](social-preview.png)

| File | Dimensions | Size | Use |
| ---- | ---------- | ---- | --- |
| `social-preview.png` | 1280×640 | ~580 KB | **Upload this** — GitHub's recommended size (lossless PNG) |
| `social-preview@2x.jpg` | 2560×1280 | ~240 KB | Crisper 2× alternative, also under GitHub's 1 MB cap |
| `social-card.html` | — | — | Source used to render the images |

## Regenerate

The images are rendered from [`social-card.html`](social-card.html) with
headless Chrome (fonts load from Google Fonts, so keep network access on):

```bash
# 1× — 1280×640 PNG (the canonical upload)
chrome --headless=new --hide-scrollbars --force-color-profile=srgb \
  --virtual-time-budget=10000 --window-size=1280,640 \
  --screenshot=.github/social-preview/social-preview.png \
  .github/social-preview/social-card.html

# 2× — add --force-device-scale-factor=2 (emits 2560×1280), then save as JPEG
# to stay under GitHub's 1 MB limit (a 2× PNG is ~1.7 MB and won't upload).
```

On Windows the Chrome binary is at
`C:\Program Files\Google\Chrome\Application\chrome.exe`; on macOS use
`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`. Microsoft Edge
(`msedge`) accepts the same flags.

## Upload to GitHub

There is **no API** for the social preview — it must be set in the web UI:

**Settings → General → Social preview → Edit → Upload an image.**

GitHub recommends 1280×640 and rejects files over 1 MB; both images above fit.
