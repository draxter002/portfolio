Hosting this Next.js portfolio on Render

Quick steps

1. Push your repo to GitHub (or GitLab/Bitbucket) and connect it to Render.
2. Create a new "Web Service" on Render and select the repository/branch.
3. Use the following settings in the Create Service form:
   - Environment: Node
   - Build Command: npm install && npm run build
   - Start Command: npm run start
   - Instance/Plan: free (or choose a paid plan)
4. Render sets the PORT environment variable automatically. The project `start` script uses `$PORT`.
5. Set these environment variables in Render's dashboard:
   - NODE_ENV=production
   - NEXT_PUBLIC_EMAILJS_SERVICE_ID
   - NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
   - NEXT_PUBLIC_EMAILJS_PUBLIC_KEY

Notes

- This repo contains a `render.yaml` which will auto-configure a service when you connect the repository to Render (optional). You can still create the service manually in the Render UI.
- If your app is fully static (no server-side rendering), consider using Render Pages or exporting a static site.
- If you prefer Docker, add a `Dockerfile` and configure the service to use Docker instead.

Troubleshooting

- If build fails on Render, check the build logs for missing environment vars or incompatible Node versions. You can pin Node by adding an `engines` field in `package.json` or using a Dockerfile.
- Locally, build with:

```powershell
cd "c:\Users\paula\Desktop\coding\portfolio"
npm install
npm run build
npm run start
```

Render will run `npm run start` with the correct `PORT`.
