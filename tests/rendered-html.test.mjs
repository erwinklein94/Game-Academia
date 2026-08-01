import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", process.pid + "-" + Date.now());
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renderiza o perfil esportivo da Vértice", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Vértice — Perfil de Alex Ribeiro<\/title>/i);
  assert.match(html, /Alex Ribeiro/);
  assert.match(html, /Seu personagem/);
  assert.match(html, /Marcos do atleta/);
  assert.match(html, /Musculação/);
  assert.match(html, /Powerlifting/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("remove o starter e mantém os recursos de publicação", async () => {
  const [page, layout, packageJson, css, workflow] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8"),
  ]);

  assert.match(page, /"use client"/);
  assert.match(page, /handlePhotoChange/);
  assert.match(page, /setBodyType/);
  assert.match(page, /setActiveSport/);
  assert.match(page, /vertice:sports:v1/);
  assert.match(page, /window\.localStorage\.setItem/);
  assert.match(page, /function saveSport/);
  assert.match(page, /function deleteSport/);
  assert.match(page, /function saveRecord/);
  assert.match(page, /function deleteRecord/);
  assert.match(layout, /Vértice — Seu progresso tem identidade/);
  assert.match(layout, /Game-Academia\/og\.png/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(packageJson, /"build:github": "next build"/);
  assert.match(css, /@media \(max-width: 680px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(workflow, /actions\/deploy-pages@v4/);

  assert.deepEqual(
    await readdir(new URL("../app/_sites-preview", import.meta.url)),
    [],
  );
  await access(new URL("public/og.png", templateRoot));
});
