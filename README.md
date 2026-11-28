# 🎁 Birthday Surprise for Ananya

Open `index.html` in a browser (double-click works). No install or build step.

## Personalise
Everything editable lives in **`js/config.js`**: names, age, the 4 reasons, photo captions, the letter, the WhatsApp number for the "Say thanks" button, and music.

## Photos
1. Put images in **`photos/`**.
2. List them in `photos: [...]` in `js/config.js` (`src` + `caption`). Add or remove entries freely.
   A missing file shows a friendly "Add photo" placeholder instead of breaking.

## Music
A music-box "Happy Birthday" is synthesised in the browser by default (no file needed).
To use your own track: put an mp3 in `audio/` and set `music.file: "audio/yourfile.mp3"`.

## Preview a single stage while editing
Add `#N` to the URL, e.g. `index.html#5` opens the balloons directly. Remove it before sharing.

## Sharing it
Upload the whole folder to any static host (Netlify Drop, GitHub Pages, Vercel) and send her the link.
Fonts and confetti load from CDNs, so it needs an internet connection.
