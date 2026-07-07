# Unit 3606 — 5 Defries St Landing Page

Static, zero-JavaScript landing page. Deploy by pointing Vercel or Netlify at this
`condo-landing/` folder as the project root — no build step required.

## Adding your photos

1. Create an `images/` folder here and drop your photos in.
2. **Hero**: in `index.html`, replace the `.hero-bg` gradient (see the comment in the
   `<style>` block) with `background-image: url('images/your-hero.jpg');`.
3. **Gallery**: replace each placeholder `<figure>` background with an
   `<img src="images/..." alt="..." class="absolute inset-0 h-full w-full object-cover" loading="lazy" />`.
4. **Views section**: swap the two inline gradients for photos the same way.

## Security posture

- **No JavaScript at all** — CSP sets `script-src 'none'`, so even injected scripts can't run.
- **Strict security headers** shipped for both hosts: `_headers` (Netlify) and
  `vercel.json` (Vercel) set CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, COOP/CORP. A fallback CSP `<meta>` tag is in the
  HTML for any other host.
- **Form protections**: required fields, `maxlength` limits, phone pattern validation,
  and a honeypot field (`bot-field`) that silently drops bot submissions on Netlify.
- **Before launch**: replace the visual "I'm not a robot" checkbox with a real widget
  (Cloudflare Turnstile or reCAPTCHA) — note this requires relaxing `script-src` and
  `frame-src` in the CSP for that provider's domains. On Vercel, also point the form
  `action` at a form endpoint (Formspree, Basin, or an API route); on Netlify the
  built-in Forms capture works as-is via `data-netlify="true"`.

## Rebuilding the CSS

`tailwind.css` is compiled from `input.css` + `tailwind.config.js` (both in this folder).
If you change Tailwind classes in `index.html`, rebuild with:

```bash
npx tailwindcss@3 -c tailwind.config.js -i input.css -o tailwind.css --minify
```
