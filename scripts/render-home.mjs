import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const url = "https://ai-powered-interview-preparation-pl-ecru.vercel.app/";
const title = "Interview Preparation for Software Engineers | Interview Prep";
const description = "Practice coding, system design and behavioral interview questions with interactive hints and a 15-minute interview preparation guide.";
const shell = await readFile("dist/index.html", "utf8");
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
let content;
try {
  const { InterviewHome } = await vite.ssrLoadModule("/src/components/LandingPage.tsx");
  content = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(InterviewHome)));
} finally {
  await vite.close();
}

// Keep the noindex SPA shell for private routes. Render only anonymous content at /.
const home = shell.replace(/<meta name="robots"[^>]+>/, `<link rel="canonical" href="${url}" />
    <meta name="description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org", "@type": "WebSite", name: "Interview Prep", url, description,
    })}</script>`)
  .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
  .replace('<div id="root"></div>', () => `<div id="root"><main>${content}</main></div>`);
if (home.includes("noindex") || !home.includes("<h1>") || !shell.includes("noindex")) {
  throw new Error("Expected an indexable home and a private application shell");
}
await Promise.all([
  writeFile("dist/private.html", shell),
  writeFile("dist/index.html", home),
  writeFile("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`),
  writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc></url></urlset>
`),
]);
