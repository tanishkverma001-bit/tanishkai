# TANISHK AI — Cloudflare Pages Edition

A colourful, responsive AI workspace built with HTML, CSS, JavaScript, Cloudflare Pages Functions, and Workers AI.

## Features
- Gradient/glassmorphism UI with dark/light theme and mobile sidebar
- AI text chat through `/api/chat`
- Browser voice input (microphone) and optional spoken AI replies
- AI image generation through `/api/image` using FLUX Schnell
- No provider secret is exposed in frontend code

## Deploy to Cloudflare Pages
1. Extract this ZIP. Upload the **contents of the `TANISHK_AI_Advanced_Neon` folder** to a GitHub repository (the `public` and `functions` folders must be at repository root).
2. In Cloudflare Dashboard → Workers & Pages, create a Pages project connected to that repository.
3. Set build output directory to `public`; leave build command empty.
4. In the Pages project settings, add a **Workers AI binding** named exactly `AI`.
5. Save and redeploy.
6. Open the deployed `*.pages.dev` URL. Test chat and image generation.

## Local preview
Use Wrangler with Cloudflare authentication: `npx wrangler pages dev public`. The Pages Functions need the Workers AI binding.

## Important notes
- Voice input/output uses browser Web Speech APIs. Microphone permission and a supported browser (such as current Chrome or Edge) are required. Speech recognition support varies by browser/device.
- AI chat and image generation require an active Workers AI binding and account access. Provider availability, usage limits, and pricing are controlled by Cloudflare.
- This project is a deployable starter; it has not been deployed to your Cloudflare account from here.
- The CSS and JavaScript paths are relative (`./style.css`, `./app.js`) so the page also renders correctly when opened directly from the extracted folder. For production, use the Pages URL.
