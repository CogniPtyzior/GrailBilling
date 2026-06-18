/**
 * Generates a bilingual, static, portfolio-ready API reference.
 *
 * The runtime OpenAPI builders remain untouched. This script clones their output,
 * enriches the clone for public documentation, and writes a portable static
 * bundle that can be copied into the portfolio repository.
 */
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { buildOpenApiDocument } from "../../src/app/openapi/build-openapi.js";
import {
  apiReferenceLinks,
  locales,
  operationIds,
  redocVersion,
  tagGroups,
  type ApiReferenceLocale
} from "./api-reference.metadata.js";

type OpenApiDocument = Record<string, any>;
type OpenApiOperation = {
  tags?: string[];
  summary?: string;
  description?: string;
  operationId?: string;
  responses?: Record<string, unknown>;
};

const outputRoot = resolve("docs-export/grail-billing-api");
const sourceCss = resolve("scripts/docs/api-reference-theme.css");
const redocClient = `
(function () {
  var root = document.getElementById("redoc");
  var fallback = document.querySelector(".api-fallback");

  function showFallback() {
    if (fallback) {
      fallback.setAttribute("data-visible", "true");
    }
  }

  if (!root || !window.Redoc || !window.__GRAIL_OPENAPI_DOCUMENT__) {
    showFallback();
    return;
  }

  window.Redoc.init(
    window.__GRAIL_OPENAPI_DOCUMENT__,
    {
      hideDownloadButton: false,
      nativeScrollbars: true,
      scrollYOffset: 0
    },
    root
  );
})();
`.trim();
const localAssetVersion = "20260618-iframe";
const faviconDataUri =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='12' fill='%2345e0cd'/%3E%3C/svg%3E";

await rm(outputRoot, { force: true, recursive: true });
await mkdir(resolve(outputRoot, "assets"), { recursive: true });
await cp(sourceCss, resolve(outputRoot, "assets/grail-api-reference.css"));
await writeFile(resolve(outputRoot, "assets/grail-redoc-client.js"), `${redocClient}\n`);

for (const locale of Object.keys(locales) as ApiReferenceLocale[]) {
  const document = enrichOpenApiDocument(buildOpenApiDocument(), locale);
  const localeDir = resolve(outputRoot, locale);

  await mkdir(localeDir, { recursive: true });
  await writeFile(resolve(localeDir, "openapi.json"), `${JSON.stringify(document, null, 2)}\n`);
  await writeFile(resolve(localeDir, "openapi-document.js"), renderOpenApiDocumentScript(document));
  await writeFile(resolve(localeDir, "index.html"), renderHtml(locale));
  await writeFile(resolve(localeDir, "reference.html"), renderReferenceHtml(locale));
}

console.info(`Static API reference generated in ${outputRoot}`);

function enrichOpenApiDocument(
  source: OpenApiDocument,
  locale: ApiReferenceLocale
): OpenApiDocument {
  const metadata = locales[locale];
  const document = structuredClone(source) as OpenApiDocument;

  document.info = {
    ...(document.info as Record<string, unknown>),
    title: metadata.pageTitle,
    description: metadata.infoDescription.trim()
  };
  document.servers = [
    {
      url: "http://localhost:6001",
      description: "Local demo API server"
    }
  ];
  delete document.externalDocs;
  document.tags = ((document.tags as Array<{ name: string; description?: string }>) ?? []).map(
    (tag) => ({
      ...tag,
      description: (metadata.tagDescriptions as Record<string, string>)[tag.name] ?? tag.description
    })
  );
  document["x-tagGroups"] = tagGroups;

  enrichOperations(document, locale);
  renameBearerSecurityScheme(document);
  addPortfolioExamples(document);
  sanitizePublicExamples(document);

  return document;
}

function enrichOperations(document: OpenApiDocument, locale: ApiReferenceLocale): void {
  const metadata = locales[locale];
  const paths = document.paths as Record<string, Record<string, OpenApiOperation>>;

  for (const [path, pathItem] of Object.entries(paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      const key = `${method.toUpperCase()} ${path}`;
      operation.operationId = operationIds[key] ?? operation.operationId;
      const summary = (metadata.operationSummaries as Record<string, string>)[key];
      if (summary) {
        operation.summary = summary;
      }
      const description = (metadata.operationDescriptions as Record<string, string>)[key];
      if (description) {
        operation.description = description;
      }
    }
  }
}

function renameBearerSecurityScheme(document: OpenApiDocument): void {
  const components = document.components as
    | { securitySchemes?: Record<string, Record<string, unknown>> }
    | undefined;
  const bearerAuth = components?.securitySchemes?.bearerAuth;

  if (!bearerAuth || !components?.securitySchemes) return;

  components.securitySchemes.BearerToken = {
    ...bearerAuth,
    description: "Paste the access token returned by POST /api/auth/token."
  };
  delete components.securitySchemes.bearerAuth;
  replaceSecurityRequirementKeys(document, "bearerAuth", "BearerToken");
}

function replaceSecurityRequirementKeys(value: unknown, from: string, to: string): void {
  if (!value || typeof value !== "object") return;

  if (Array.isArray(value)) {
    value.forEach((item) => replaceSecurityRequirementKeys(item, from, to));
    return;
  }

  const record = value as Record<string, unknown>;
  if (Object.prototype.hasOwnProperty.call(record, from)) {
    record[to] = record[from];
    delete record[from];
  }

  Object.values(record).forEach((item) => replaceSecurityRequirementKeys(item, from, to));
}

function addPortfolioExamples(document: OpenApiDocument): void {
  setJsonExample(document, "GET", "/api/companies", "200", {
    data: [
      {
        id: "company-aurora",
        name: "Aurora Consulting",
        legalName: "Aurora Consulting SAS",
        vatNumber: "FR12345678901"
      }
    ]
  });
  setJsonExample(document, "GET", "/api/customers", "200", {
    data: [
      {
        id: "customer-nova",
        name: "Nova Retail",
        email: "billing@nova-retail.test"
      }
    ]
  });
  setJsonExample(document, "GET", "/api/catalog/products", "200", {
    data: [
      {
        id: "product-api-platform",
        name: "API platform delivery",
        unitPrice: 750,
        currency: "EUR",
        active: true
      }
    ]
  });
  setJsonExample(document, "GET", "/api/reference-data/tax-rates", "200", {
    data: [
      {
        id: "tax-fr-vat-20",
        name: "French standard VAT",
        rate: 20,
        country: "FR",
        active: true
      }
    ]
  });
  setJsonExample(document, "GET", "/api/billing/invoices", "200", {
    data: [
      {
        id: "invoice-example-issued",
        status: "issued",
        paymentStatus: "unpaid",
        companyId: "company-aurora",
        customerId: "customer-nova",
        totalIncludingTax: 1800,
        currency: "EUR"
      }
    ],
    paging: { limit: 50, offset: 0 }
  });
  setJsonExample(document, "GET", "/api/billing/invoices/{invoiceId}", "200", {
    id: "invoice-example-issued",
    status: "issued",
    reference: "2026-0001",
    customerSnapshot: {
      id: "customer-nova",
      name: "Nova Retail"
    },
    companySnapshot: {
      id: "company-aurora",
      legalName: "Aurora Consulting SAS"
    },
    totals: {
      excludingTax: 1500,
      tax: 300,
      includingTax: 1800,
      currency: "EUR"
    }
  });
}

function sanitizePublicExamples(document: OpenApiDocument): void {
  const replacements: Record<string, string> = {
    "seeded or admin-created": "registered or admin-created",
    seeded: "registered",
    seeds: "initializes",
    seed: "demo",
    "invoice-seed-issued": "invoice-example-issued",
    "invoice-seed-draft": "invoice-example-draft",
    "company-grail": "company-aurora",
    "customer-acme": "customer-nova",
    "product-architecture-workshop": "product-api-platform",
    "tax-fr-standard-20": "tax-fr-vat-20",
    "ACME Corporation": "Nova Retail",
    "billing@acme.test": "billing@nova-retail.test",
    "Grail Billing SAS": "Aurora Consulting SAS",
    "read models": "API views",
    "read model": "API view",
    "query-side read models": "API responses",
    "Runtime metrics snapshot": "Runtime metrics report",
    snapshots: "locked invoice details",
    snapshot: "locked invoice detail",
    DTOs: "request data",
    DTO: "request data"
  };

  replaceStringsDeep(document, replacements);
}

function replaceStringsDeep(value: unknown, replacements: Record<string, string>): void {
  if (!value || typeof value !== "object") return;

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const item = value[index];
      value[index] = replaceStringValue(item, replacements);
      replaceStringsDeep(value[index], replacements);
    }
    return;
  }

  const record = value as Record<string, unknown>;
  for (const [key, item] of Object.entries(record)) {
    record[key] = replaceStringValue(item, replacements);
    replaceStringsDeep(record[key], replacements);
  }
}

function replaceStringValue(value: unknown, replacements: Record<string, string>): unknown {
  if (typeof value !== "string") return value;

  return Object.entries(replacements).reduce(
    (current, [search, replacement]) => current.replaceAll(search, replacement),
    value
  );
}

function setJsonExample(
  document: OpenApiDocument,
  method: string,
  path: string,
  status: string,
  example: unknown
): void {
  const operation = ((document.paths as Record<string, Record<string, OpenApiOperation>>)[path] ??
    {})[method.toLowerCase()];
  if (!operation) return;

  operation.responses ??= {};
  const response = (operation.responses[status] ??= { description: "Response" }) as Record<
    string,
    unknown
  >;
  response.content = {
    "application/json": {
      example
    }
  };
}

function renderHtml(locale: ApiReferenceLocale): string {
  const metadata = locales[locale];
  const summaryItems = metadata.summaryItems
    .map(
      ([label, value]) => `
          <div>
            <dt>${escapeHtml(label)}</dt>
            <dd>${escapeHtml(value)}</dd>
          </div>`
    )
    .join("");
  const chips = metadata.chips
    .map((chip) => `<span class="chip">${escapeHtml(chip)}</span>`)
    .join("");
  const highlights = metadata.highlights
    .map(
      (highlight) => `
        <article class="highlight-card">
          <h3>${escapeHtml(highlight.title)}</h3>
          <p>${escapeHtml(highlight.text)}</p>
        </article>`
    )
    .join("");
  const flowSteps = metadata.flowSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");

  return `<!doctype html>
<html lang="${metadata.htmlLang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${escapeHtml(metadata.metaDescription)}" />
    <title>${escapeHtml(metadata.pageTitle)}</title>
    <link rel="icon" href="${faviconDataUri}" />
    <link rel="stylesheet" href="../assets/grail-api-reference.css?v=${localAssetVersion}" />
  </head>
  <body>
    <div class="page-shell">
      <section class="hero" aria-labelledby="page-title">
        <div class="hero__content">
          <div class="topbar">
            <a class="brand" href="${apiReferenceLinks.portfolio}" target="_blank" rel="noopener">
              <span class="brand__mark" aria-hidden="true"></span>
              <span>Damien Farina</span>
            </a>
            <a class="lang-link" href="${metadata.languageHref}">${escapeHtml(metadata.languageLabel)}</a>
          </div>

          <p class="eyebrow">${escapeHtml(metadata.eyebrow)}</p>
          <h1 id="page-title">${escapeHtml(metadata.heroTitle)}</h1>
          <p class="lead">${escapeHtml(metadata.heroLead)}</p>

          <div class="chips" aria-label="Technology highlights">
            ${chips}
          </div>

          <nav class="actions" aria-label="Project links">
            <a class="button button--primary" href="#api-reference-section">${escapeHtml(metadata.primaryAction)}</a>
            <a class="button" href="${apiReferenceLinks.portfolio}" target="_blank" rel="noopener">${escapeHtml(metadata.secondaryAction)}</a>
            <a class="button" href="${apiReferenceLinks.github}" target="_blank" rel="noopener">${escapeHtml(metadata.links.github)}</a>
            <a class="button" href="${apiReferenceLinks.repository}" target="_blank" rel="noopener">${escapeHtml(metadata.links.repository)}</a>
            <a class="button" href="${apiReferenceLinks.linkedin}" target="_blank" rel="noopener">${escapeHtml(metadata.links.linkedin)}</a>
          </nav>
        </div>

        <aside class="summary-card" aria-labelledby="summary-title">
          <h2 id="summary-title">${escapeHtml(metadata.summaryTitle)}</h2>
          <dl class="summary-list">
            ${summaryItems}
          </dl>
        </aside>
      </section>

      <section class="section" aria-labelledby="highlights-title">
        <div class="section__header">
          <p class="eyebrow">${escapeHtml(metadata.highlightsEyebrow)}</p>
          <h2 id="highlights-title">${escapeHtml(metadata.highlightsTitle)}</h2>
          <p>${escapeHtml(metadata.highlightsLead)}</p>
        </div>
        <div class="highlight-grid">
          ${highlights}
        </div>
      </section>

      <section class="section" aria-labelledby="flow-title">
        <div class="section__header">
          <p class="eyebrow">${escapeHtml(metadata.flowEyebrow)}</p>
          <h2 id="flow-title">${escapeHtml(metadata.flowTitle)}</h2>
        </div>
        <div class="flow-card">
          <ol class="flow-list">
            ${flowSteps}
          </ol>
        </div>
      </section>

      <section class="section" id="api-reference-section" aria-labelledby="api-title">
        <div class="section__header">
          <p class="eyebrow">${escapeHtml(metadata.apiEyebrow)}</p>
          <h2 id="api-title">${escapeHtml(metadata.apiTitle)}</h2>
          <p>${escapeHtml(metadata.apiLead)}</p>
        </div>

        <div class="api-reference-actions" aria-label="Reference and project links">
          <a class="button" href="./reference.html?v=${localAssetVersion}" target="_blank" rel="noopener">
            ${escapeHtml(metadata.openFullReference)}
          </a>
          <a class="button" href="${apiReferenceLinks.portfolio}" target="_blank" rel="noopener">
            ${escapeHtml(metadata.links.portfolio)}
          </a>
          <a class="button" href="${apiReferenceLinks.github}" target="_blank" rel="noopener">
            ${escapeHtml(metadata.links.github)}
          </a>
          <a class="button" href="${apiReferenceLinks.repository}" target="_blank" rel="noopener">
            ${escapeHtml(metadata.links.repository)}
          </a>
          <a class="button" href="${apiReferenceLinks.linkedin}" target="_blank" rel="noopener">
            ${escapeHtml(metadata.links.linkedin)}
          </a>
        </div>
        <iframe
          class="api-reference-frame"
          src="./reference.html?v=${localAssetVersion}"
          title="${escapeHtml(metadata.apiTitle)}"
          loading="lazy"
        ></iframe>
        <div class="api-fallback" id="api-reference-fallback">
          <h3>${escapeHtml(metadata.fallbackTitle)}</h3>
          <p>${escapeHtml(metadata.fallbackText)}</p>
          <a href="./openapi.json">${escapeHtml(metadata.fallbackLink)}</a>
        </div>
      </section>

      <footer class="footer">
        <p>Grail Billing API · OpenAPI 3 · Redoc ${redocVersion}</p>
      </footer>
    </div>

  </body>
</html>
`;
}

function renderReferenceHtml(locale: ApiReferenceLocale): string {
  const metadata = locales[locale];

  return `<!doctype html>
<html lang="${metadata.htmlLang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(metadata.apiTitle)} · ${escapeHtml(metadata.pageTitle)}</title>
    <link rel="icon" href="${faviconDataUri}" />
    <style>
      html,
      body,
      #redoc {
        display: block;
        width: 100%;
        min-width: 320px;
        min-height: 100vh;
        margin: 0;
        background: #ffffff;
      }

      body {
        overflow-x: hidden;
      }

      .api-fallback {
        display: none;
        padding: 24px;
        color: #1f2937;
        font-family:
          Inter,
          ui-sans-serif,
          system-ui,
          -apple-system,
          BlinkMacSystemFont,
          "Segoe UI",
          sans-serif;
      }

      .api-fallback[data-visible="true"] {
        display: block;
      }
    </style>
  </head>
  <body>
    <div id="redoc"></div>
    <noscript class="api-fallback" data-visible="true">
      <h1>${escapeHtml(metadata.fallbackTitle)}</h1>
      <p>${escapeHtml(metadata.fallbackText)}</p>
      <a href="./openapi.json">${escapeHtml(metadata.fallbackLink)}</a>
    </noscript>

    <script src="https://cdn.jsdelivr.net/npm/redoc@${redocVersion}/bundles/redoc.standalone.js"></script>
    <script src="./openapi-document.js?v=${localAssetVersion}"></script>
    <script src="../assets/grail-redoc-client.js?v=${localAssetVersion}"></script>
  </body>
</html>
`;
}

function renderOpenApiDocumentScript(document: OpenApiDocument): string {
  const serializedDocument = JSON.stringify(document).replaceAll("</script", "<\\/script");

  return `window.__GRAIL_OPENAPI_DOCUMENT__ = ${serializedDocument};\n`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
