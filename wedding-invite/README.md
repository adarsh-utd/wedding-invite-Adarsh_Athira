# Wedding invitation (React + Vite)

1. `npm install`
2. Edit names, venue, map, text in `src/config.js`
3. Put photos in `public/photos/` (names listed in `src/config.js`)
4. `npm run dev` to preview, `npm run build` to build

## Deploy on Netlify
- Push to GitHub, then Netlify > Add new site > Import from Git. Build settings are read from `netlify.toml` (build: `npm run build`, publish: `dist`).
- Or drag the `dist` folder onto https://app.netlify.com/drop after `npm run build`.

## RSVP form
One form (`rsvp`) collects name, coming or not, number of guests and an optional fun fact about the couple. It uses Netlify Forms.
After deploying, open Netlify > your site > Forms to see replies, and add email notifications under Forms > Form notifications.
Forms do not work in `npm run dev`, only on the deployed site.
