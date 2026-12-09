# Solvexa

A single-page Next.js App Router site for Solvexa, with a Brevo transactional lead route. The production target is Vercel and the canonical hostname is `solvexa.dpdns.org`.

## Files

```text
solvexa/
├── .env.example
├── .gitignore
├── README.md
├── next.config.mjs
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── app/
│   ├── api/
│   │   └── lead/
│   │       └── route.js
│   ├── layout.jsx
│   ├── lead-form.jsx
│   ├── page.jsx
│   ├── sculpture.jsx
│   └── style.css
└── public/
    ├── builder.webp
    ├── clinic.webp
    └── service.webp
```

## 1. Install and run

Extract the ZIP and open a terminal in the `solvexa` folder. Use Node.js 24.

```bash
node --version
npm install
cp .env.example .env.local
npm run dev
```

Use `Copy-Item .env.example .env.local` in PowerShell. Open [http://localhost:3000](http://localhost:3000).

## 2. Configure lead notifications

Set these variables in `.env.local` and restart the development server.

| Variable | Value |
|---|---|
| `BREVO_API_KEY` | Your private Brevo API key for transactional sends |
| `BREVO_SENDER_EMAIL` | The verified Brevo sender address. Defaults to `hello@solvexa.dpdns.org` |

Use an address from Brevo's verified senders. Keep the API key server-side and out of Git. The recipient is `hello@solvexa.dpdns.org` and the visitor's work email is the Reply-To. The form confirms success after Brevo accepts the notification. If the key is missing or delivery cannot be confirmed, the form preserves the fields and offers a prefilled email draft.

[Brevo transactional email API](https://developers.brevo.com/reference/send-transac-email)

## 3. Test the production build

```bash
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) and submit an inquiry with a work email you control. Check the Gmail inbox that receives Cloudflare Email Routing forwards, and confirm that Reply addresses the supplied work email. Separately, try the site on mobile and with reduced motion enabled. The WebGL hero falls back to a CSS sculpture when WebGL is unavailable and uses a static CSS sculpture for reduced motion.

## 4. Push to GitHub

Create an empty GitHub repository named `solvexa`. Replace `YOUR_GITHUB_USERNAME` in the URL before running the commands.

```bash
git init -b main
git add .
git status --short
git commit -m "Build Solvexa digital flagship"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/solvexa.git
git push -u origin main
```

## 5. Import to Vercel

1. In Vercel, select **Add New → Project** and import the GitHub repository.
2. Select **Next.js**, use the repository root, and select Node.js **24.x** if prompted. Leave the build and output defaults in place so Vercel publishes both the page and the API route.
3. Add `BREVO_API_KEY` and `BREVO_SENDER_EMAIL` under **Environment Variables** for Production. Add them to Preview as well if preview deployments should send real notifications.
4. Deploy and test the intake on the Vercel hostname before switching custom-domain DNS.

Alternatively, deploy from your terminal.

```bash
npx vercel link
npx vercel env add BREVO_API_KEY production
npx vercel env add BREVO_SENDER_EMAIL production
npx vercel deploy --prod
```

[Vercel CLI deployment](https://vercel.com/docs/projects/deploy-from-cli)

## 6. Connect the domain in Cloudflare

Add `solvexa.dpdns.org` under the Vercel project's **Settings → Domains**, or run the following with the actual Vercel project name.

```bash
npx vercel domains add solvexa.dpdns.org solvexa
npx vercel domains inspect solvexa.dpdns.org
```

In Cloudflare, use the exact website DNS records from Vercel. Replace any conflicting website record for that hostname if directed by Vercel and set the Vercel website record to **DNS only** during verification. Retain the Cloudflare Email Routing MX records and the SPF, DKIM, DMARC, and Brevo authentication records. Wait for Vercel to show the domain and HTTPS as valid, then submit a test inquiry from the custom domain.

[Vercel custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
