
import fs from "node:fs/promises";
import path from "node:path";

const API_URL =
  process.env.COVERS_DATA_URL ||
  "http://localhost:8888/.netlify/functions/sheets";

const COVERS_DIR = path.resolve("public", "covers");
const DELAY_MS = Number(process.env.COVERS_DELAY_MS || 3000);
const MAX_RETRIES = 4;
const INITIAL_RETRY_MS = 15000;
const FORCE = process.argv.includes("--force");

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function retryAfterMs(response) {
  const value = response.headers.get("retry-after");

  if (!value) return null;

  const seconds = Number(value);

  if (Number.isFinite(seconds)) {
    return Math.max(0, seconds * 1000);
  }

  const date = Date.parse(value);

  return Number.isNaN(date)
    ? null
    : Math.max(0, date - Date.now());
}

async function fetchWithRetry(
  url,
  options = {},
  label = "petición"
) {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(url, options);

    if (response.status !== 429 || attempt >= MAX_RETRIES) {
      return response;
    }

    const backoff = INITIAL_RETRY_MS * 2 ** attempt;
    const waitMs = Math.max(
      retryAfterMs(response) || 0,
      backoff
    );

    console.log(
      `  ${label}: Steam responde HTTP 429. ` +
      `Reintento ${attempt + 1}/${MAX_RETRIES} ` +
      `en ${Math.ceil(waitMs / 1000)} s...`
    );

    await response.arrayBuffer().catch(() => {});
    await sleep(waitMs);
  }
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status} al consultar ${url}`
    );
  }

  return response.json();
}

async function main() {
  await fs.mkdir(COVERS_DIR, { recursive: true });

  console.log(`Leyendo AppID desde ${API_URL}...`);

  const dashboard = await fetchJson(API_URL);

  if (!dashboard.ok || !Array.isArray(dashboard.games)) {
    throw new Error(
      "La función de Sheets no devolvió una lista válida de juegos."
    );
  }

  const appIds = [
    ...new Set(
      dashboard.games
        .map((game) => String(game.steamAppId || ""))
        .filter((id) => /^\d+$/.test(id))
    ),
  ];

  console.log(`${appIds.length} AppID distintos encontrados.`);
  console.log(`Pausa normal entre juegos: ${DELAY_MS} ms.`);
  console.log(
    "Las portadas que ya existan se conservarán y no volverán a descargarse.\n"
  );

  let downloaded = 0;
  let skipped = 0;
  let missing = 0;

  const failures = [];

  for (let index = 0; index < appIds.length; index += 1) {
    const appId = appIds[index];

    const destination = path.join(
      COVERS_DIR,
      `${appId}.jpg`
    );

    // Si la portada ya existe, no volver a descargarla.
    if (!FORCE) {
      try {
        await fs.access(destination);

        skipped += 1;

        console.log(
          `[${index + 1}/${appIds.length}] ${appId}: ya existe, omitida.`
        );

        continue;
      } catch {
        // No existe: continuamos con la descarga.
      }
    }

    try {
      const detailsUrl =
        `https://store.steampowered.com/api/appdetails?appids=${appId}&cc=es&l=spanish`;

      const detailsResponse = await fetchWithRetry(
        detailsUrl,
        {
          headers: { Accept: "application/json" },
        },
        `AppID ${appId}`
      );

      if (!detailsResponse.ok) {
        throw new Error(
          `HTTP ${detailsResponse.status} al consultar Steam`
        );
      }

      const details = await detailsResponse.json();

      const app = details?.[appId];

      const imageUrl = app?.success
        ? app.data?.header_image
        : null;

      if (
        !imageUrl ||
        !/^https:\/\//i.test(imageUrl)
      ) {
        missing += 1;

        failures.push({
          appId,
          reason: "Steam no devolvió header_image",
        });

        console.log(
          `[${index + 1}/${appIds.length}] ${appId}: sin portada disponible.`
        );

        await sleep(DELAY_MS);
        continue;
      }

      const imageResponse = await fetchWithRetry(
        imageUrl,
        {
          headers: {
            Accept: "image/jpeg,image/*;q=0.8,*/*;q=0.5",
          },
        },
        `Imagen ${appId}`
      );

      if (!imageResponse.ok) {
        throw new Error(
          `Imagen HTTP ${imageResponse.status}`
        );
      }

      const contentType =
        imageResponse.headers.get("content-type") || "";

      if (!contentType.startsWith("image/")) {
        throw new Error(
          `Tipo de contenido inesperado: ${contentType}`
        );
      }

      const bytes = Buffer.from(
        await imageResponse.arrayBuffer()
      );

      if (!bytes.length) {
        throw new Error("La imagen está vacía");
      }

      await fs.writeFile(destination, bytes);

      downloaded += 1;

      console.log(
        `[${index + 1}/${appIds.length}] ${appId}: descargada ` +
        `(${Math.round(bytes.length / 1024)} KB).`
      );

    } catch (error) {
      failures.push({
        appId,
        reason: error.message,
      });

      console.log(
        `[${index + 1}/${appIds.length}] ${appId}: ERROR - ${error.message}`
      );
    }

    await sleep(DELAY_MS);
  }

  const report = {
    totalAppIds: appIds.length,
    downloaded,
    skipped,
    missing,
    failures,
  };

  await fs.writeFile(
    path.join(COVERS_DIR, "download-report.json"),
    JSON.stringify(report, null, 2)
  );

  console.log("\nProceso terminado:");
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(
    "No se pudieron descargar las portadas:",
    error
  );

  process.exitCode = 1;
});
