/**
 * Portfolio-oriented metadata used to enrich the exported API reference only.
 *
 * Runtime Swagger/OpenAPI definitions stay untouched; this file feeds the static
 * documentation export copied into the portfolio repository.
 */
export type ApiReferenceLocale = "en" | "fr";

export const redocVersion = "2.5.0";

export const apiReferenceLinks = {
  portfolio: "https://cogniptyzior.github.io/",
  github: "https://github.com/CogniPtyzior",
  repository: "https://github.com/CogniPtyzior/GrailBilling",
  linkedin: "https://www.linkedin.com/in/damien-farina/"
};

export const tagGroups = [
  { name: "Getting started", tags: ["Auth", "Observability"] },
  { name: "Business workflow", tags: ["Billing / Invoices"] },
  {
    name: "Supporting contexts",
    tags: ["Companies", "Customers", "Catalog / Products", "Reference Data / Tax Rates"]
  }
];

export const operationIds: Record<string, string> = {
  "POST /api/auth/token": "issueBearerToken",
  "GET /api/auth/users": "listApiUsers",
  "POST /api/auth/users": "createApiUser",
  "PATCH /api/auth/users/{userId}": "updateApiUser",
  "GET /health": "checkLiveness",
  "GET /ready": "checkReadiness",
  "GET /api/metrics": "readRuntimeMetrics",
  "GET /api/billing/invoices": "listInvoices",
  "POST /api/billing/invoices": "createDraftInvoice",
  "GET /api/billing/invoices/{invoiceId}": "getInvoiceDetails",
  "POST /api/billing/invoices/{invoiceId}/finalize": "finalizeInvoice",
  "POST /api/billing/invoices/{invoiceId}/payments": "registerInvoicePayment",
  "GET /api/companies": "listCompanies",
  "POST /api/companies": "createCompany",
  "GET /api/companies/{companyId}": "getCompany",
  "GET /api/customers": "listCustomers",
  "POST /api/customers": "createCustomer",
  "GET /api/customers/{customerId}": "getCustomer",
  "GET /api/catalog/products": "listProducts",
  "POST /api/catalog/products": "createProduct",
  "GET /api/catalog/products/{productId}": "getProduct",
  "GET /api/reference-data/tax-rates": "listTaxRates",
  "POST /api/reference-data/tax-rates": "createTaxRate",
  "GET /api/reference-data/tax-rates/{taxRateId}": "getTaxRate"
};

export const locales = {
  en: {
    htmlLang: "en",
    pageTitle: "Grail Billing API Reference",
    metaDescription:
      "Static OpenAPI reference for Grail Billing, a clean architecture billing API built with Express, TypeScript and MongoDB.",
    eyebrow: "Portfolio API Reference",
    heroTitle: "Grail Billing API",
    heroLead:
      "A clean architecture billing API demonstrating DDD boundaries, MongoDB persistence, JWT authentication and operational readiness.",
    chips: ["Hexagonal Architecture", "DDD", "Express", "MongoDB", "OpenAPI", "Docker"],
    primaryAction: "Open API reference",
    secondaryAction: "View portfolio",
    languageLabel: "Français",
    languageHref: "../fr/index.html",
    links: {
      portfolio: "Portfolio",
      github: "GitHub",
      repository: "Repository",
      linkedin: "LinkedIn"
    },
    summaryTitle: "Demo Architecture",
    summaryItems: [
      ["Runtime", "Node.js, Express, TypeScript"],
      ["Persistence", "MongoDB, Mongoose, indexes and counters"],
      ["Security", "Bearer JWT and admin-protected user management"],
      ["Operations", "Health, readiness, metrics and Docker healthchecks"]
    ],
    highlightsEyebrow: "Highlights",
    highlightsTitle: "What this API demonstrates",
    highlightsLead:
      "The reference below is generated from the same OpenAPI source as Swagger, then enriched for portfolio reading.",
    highlights: [
      {
        title: "Billing lifecycle",
        text: "Draft invoices, official issuance, locked invoice details, payments and searchable status."
      },
      {
        title: "Bounded contexts",
        text: "Auth, Billing, Companies, Customers, Catalog and Reference Data stay separated."
      },
      {
        title: "Operational demo",
        text: "Readiness, admin-only metrics, Docker healthchecks and deterministic demo resets."
      },
      {
        title: "Developer workflow",
        text: "Swagger remains concise for local testing; this export is optimized for read-only publication."
      }
    ],
    flowEyebrow: "Workflow",
    flowTitle: "Recommended reading flow",
    flowSteps: [
      "Authenticate with a demo or admin account.",
      "Create supporting data: company, customer, tax rate and product.",
      "Create a draft invoice from validated request data.",
      "Issue it to lock invoice details and assign an invoice reference.",
      "Register payments and read the invoice projection."
    ],
    apiEyebrow: "Reference",
    apiTitle: "API Reference",
    apiLead:
      "Browse endpoints, request examples, responses and authentication requirements from the generated OpenAPI document.",
    openFullReference: "Open full API reference",
    fallbackTitle: "API reference could not be loaded",
    fallbackText:
      "The API reference loads the OpenAPI document through the browser. If this page is opened directly as a local file, use the API route /api/reference/en/ or open the OpenAPI document directly.",
    fallbackLink: "Open openapi.json",
    infoDescription: `
## Overview

Grail Billing is a demonstration billing API built with Express, TypeScript, MongoDB and Mongoose. It showcases hexagonal architecture, pragmatic DDD, bounded contexts, JWT authentication, deterministic demo data, runtime observability and Docker deployment practices.

## Reading flow

1. Request a Bearer token with \`POST /api/auth/token\`.
2. Use the token on protected \`/api/*\` routes.
3. Create companies, customers, tax rates and products.
4. Create a draft invoice.
5. Issue it to lock invoice details and assign a company invoice reference.
6. Register payments and read the updated invoice status.
`,
    tagDescriptions: {
      Auth: "Token issuance and admin-only API user management for protected API access.",
      Observability:
        "Public liveness/readiness endpoints plus admin-only in-memory runtime metrics for the current API process.",
      "Billing / Invoices":
        "Core billing workflow: draft invoices, official issuance, locked customer and issuer details, payments and searchable status.",
      Companies:
        "Issuing companies used by Billing to freeze legal identity and legal mentions when invoices are finalized.",
      Customers: "Bill-to customers used by Billing when invoices are issued.",
      "Catalog / Products":
        "Products selectable on invoice lines, including default tax-rate references and active-state filtering.",
      "Reference Data / Tax Rates":
        "Tax-rate references used by products and invoice lines. The demo includes deterministic French VAT data."
    },
    operationSummaries: {
      "POST /api/auth/token": "Sign in and get an access token",
      "GET /api/auth/users": "Review API user accounts",
      "POST /api/auth/users": "Create an API user account",
      "PATCH /api/auth/users/{userId}": "Update an API user account",
      "GET /health": "Check whether the API is running",
      "GET /ready": "Check whether the API is ready",
      "GET /api/metrics": "View runtime metrics",
      "GET /api/billing/invoices": "Search invoices",
      "POST /api/billing/invoices": "Create a draft invoice",
      "GET /api/billing/invoices/{invoiceId}": "View an invoice",
      "POST /api/billing/invoices/{invoiceId}/finalize": "Issue a draft invoice",
      "POST /api/billing/invoices/{invoiceId}/payments": "Record an invoice payment",
      "GET /api/companies": "List invoice issuers",
      "POST /api/companies": "Create an invoice issuer",
      "GET /api/companies/{companyId}": "View an invoice issuer",
      "GET /api/customers": "List billing customers",
      "POST /api/customers": "Create a billing customer",
      "GET /api/customers/{customerId}": "View a billing customer",
      "GET /api/catalog/products": "List billable products",
      "POST /api/catalog/products": "Create a billable product",
      "GET /api/catalog/products/{productId}": "View a billable product",
      "GET /api/reference-data/tax-rates": "List tax rates",
      "POST /api/reference-data/tax-rates": "Create a tax rate",
      "GET /api/reference-data/tax-rates/{taxRateId}": "View a tax rate"
    },
    operationDescriptions: {
      "POST /api/auth/token":
        "Authenticates a user and returns a Bearer token. Use this token in the Authorization header for protected endpoints.",
      "GET /api/auth/users":
        "Returns the API accounts that can authenticate against the demo. This endpoint is reserved for administrators.",
      "POST /api/auth/users":
        "Creates a new API account with a role and an active status. The password is hashed before storage.",
      "PATCH /api/auth/users/{userId}":
        "Updates an API account, for example to rotate its password, change its role or deactivate access.",
      "GET /health":
        "Lightweight liveness check. A successful response means the HTTP process is up.",
      "GET /ready":
        "Readiness check for operational traffic. It verifies that the application has completed startup and can reach MongoDB.",
      "GET /api/billing/invoices":
        "Searches invoices with optional filters such as issuer, customer, invoice status, payment status and pagination.",
      "POST /api/billing/invoices":
        "Creates a draft invoice that can still be reviewed or corrected before it is legally issued.",
      "GET /api/billing/invoices/{invoiceId}":
        "Returns the invoice visible to API consumers: status, totals, customer, issuer and legal information once the invoice has been issued.",
      "POST /api/billing/invoices/{invoiceId}/finalize":
        "Issues a draft invoice. This assigns the official invoice reference, locks the customer and issuer information, and makes the invoice immutable.",
      "POST /api/billing/invoices/{invoiceId}/payments":
        "Records a payment against an issued invoice. Reusing the same external reference is treated safely to avoid duplicate payment registration.",
      "GET /api/metrics":
        "Returns operational counters for the current API process, including HTTP traffic, authentication and rate limiting activity. This endpoint is reserved for administrators.",
      "GET /api/companies": "Lists organizations that can issue invoices through the API.",
      "POST /api/companies":
        "Creates an invoice issuer with legal identity, billing address and legal mentions.",
      "GET /api/companies/{companyId}":
        "Returns one invoice issuer and the legal information used when invoices are issued.",
      "GET /api/customers": "Lists customers that can receive invoices.",
      "POST /api/customers":
        "Creates a customer billing profile with contact information and billing address.",
      "GET /api/customers/{customerId}": "Returns one customer billing profile.",
      "GET /api/catalog/products":
        "Lists products or services that can be selected when creating invoice lines.",
      "POST /api/catalog/products":
        "Creates a billable product with a default price, currency and tax-rate reference.",
      "GET /api/catalog/products/{productId}": "Returns one billable product or service.",
      "GET /api/reference-data/tax-rates":
        "Lists tax rates available for products and invoice lines, optionally filtered by country or active status.",
      "POST /api/reference-data/tax-rates":
        "Creates a tax rate reference that can be attached to products and invoice lines.",
      "GET /api/reference-data/tax-rates/{taxRateId}": "Returns one tax rate reference."
    }
  },
  fr: {
    htmlLang: "fr",
    pageTitle: "Référence API Grail Billing",
    metaDescription:
      "Référence OpenAPI statique de Grail Billing, une API de facturation en architecture propre avec Express, TypeScript et MongoDB.",
    eyebrow: "Référence API Portfolio",
    heroTitle: "API Grail Billing",
    heroLead:
      "Une API de facturation en architecture propre qui démontre frontières DDD, persistance MongoDB, authentification JWT et readiness opérationnelle.",
    chips: ["Architecture hexagonale", "DDD", "Express", "MongoDB", "OpenAPI", "Docker"],
    primaryAction: "Ouvrir la référence API",
    secondaryAction: "Voir le portfolio",
    languageLabel: "English",
    languageHref: "../en/index.html",
    links: {
      portfolio: "Portfolio",
      github: "GitHub",
      repository: "Repository",
      linkedin: "LinkedIn"
    },
    summaryTitle: "Architecture de démonstration",
    summaryItems: [
      ["Runtime", "Node.js, Express, TypeScript"],
      ["Persistance", "MongoDB, Mongoose, indexes et compteurs"],
      ["Sécurité", "Bearer JWT et gestion utilisateurs protégée admin"],
      ["Opérations", "Health, readiness, métriques et healthchecks Docker"]
    ],
    highlightsEyebrow: "Synthèse",
    highlightsTitle: "Ce que démontre cette API",
    highlightsLead:
      "La référence ci-dessous est générée depuis la même source OpenAPI que Swagger, puis enrichie pour une lecture portfolio.",
    highlights: [
      {
        title: "Cycle de vie facture",
        text: "Brouillons, émission officielle, informations verrouillées, paiements et statut consultable."
      },
      {
        title: "Contexts bornés",
        text: "Auth, Billing, Companies, Customers, Catalog et Reference Data restent séparés."
      },
      {
        title: "Démo opérationnelle",
        text: "Readiness, métriques admin-only, healthchecks Docker et reset déterministe."
      },
      {
        title: "Workflow développeur",
        text: "Swagger reste concis pour les tests locaux ; cet export est optimisé pour la publication en lecture seule."
      }
    ],
    flowEyebrow: "Workflow",
    flowTitle: "Parcours de lecture conseillé",
    flowSteps: [
      "S'authentifier avec un compte demo ou admin.",
      "Créer les données support : company, customer, tax rate et product.",
      "Créer une facture brouillon depuis des données de requête validées.",
      "L'émettre pour verrouiller les informations et assigner une référence.",
      "Enregistrer les paiements et lire la projection facture."
    ],
    apiEyebrow: "Référence",
    apiTitle: "Référence API",
    apiLead:
      "Parcourez les endpoints, exemples de requêtes, réponses et règles d'authentification depuis le document OpenAPI généré.",
    openFullReference: "Ouvrir la référence en plein écran",
    fallbackTitle: "La référence API n'a pas pu être chargée",
    fallbackText:
      "La référence API charge le document OpenAPI via le navigateur. Si cette page est ouverte directement comme fichier local, utilisez la route API /api/reference/fr/ ou ouvrez directement le document OpenAPI.",
    fallbackLink: "Ouvrir openapi.json",
    infoDescription: `
## Vue d'ensemble

Grail Billing est une API de facturation de démonstration construite avec Express, TypeScript, MongoDB et Mongoose. Elle met en avant une architecture hexagonale, du DDD pragmatique, des contexts bornés, une authentification JWT, des données de démo déterministes, de l'observabilité runtime et des pratiques de déploiement Docker.

## Parcours de lecture

1. Demander un Bearer token avec \`POST /api/auth/token\`.
2. Utiliser le token sur les routes protégées \`/api/*\`.
3. Créer companies, customers, tax rates et products.
4. Créer une facture brouillon.
5. L'émettre pour verrouiller les informations et assigner une référence de facture.
6. Enregistrer les paiements et relire le statut mis à jour.
`,
    tagDescriptions: {
      Auth: "Émission de tokens et gestion admin-only des utilisateurs API pour les accès protégés.",
      Observability:
        "Endpoints publics de liveness/readiness et métriques runtime en mémoire, accessibles uniquement aux admins.",
      "Billing / Invoices":
        "Workflow central de facturation : brouillons, émission officielle, informations client et émetteur verrouillées, paiements et statut consultable.",
      Companies:
        "Compagnies émettrices utilisées par Billing pour figer l'identité légale et les mentions lors de la finalisation.",
      Customers:
        "Clients facturés utilisés par Billing pour figer l'identité client et l'adresse de facturation.",
      "Catalog / Products":
        "Produits sélectionnables dans les lignes de facture, avec référence de taux de taxe par défaut et filtrage actif.",
      "Reference Data / Tax Rates":
        "Référentiels de taux de taxe utilisés par les produits et les lignes de facture. La démo inclut une TVA française déterministe."
    },
    operationSummaries: {
      "POST /api/auth/token": "Se connecter et obtenir un token",
      "GET /api/auth/users": "Consulter les comptes API",
      "POST /api/auth/users": "Créer un compte API",
      "PATCH /api/auth/users/{userId}": "Modifier un compte API",
      "GET /health": "Vérifier que l'API répond",
      "GET /ready": "Vérifier que l'API est prête",
      "GET /api/metrics": "Consulter les métriques runtime",
      "GET /api/billing/invoices": "Rechercher des factures",
      "POST /api/billing/invoices": "Créer une facture brouillon",
      "GET /api/billing/invoices/{invoiceId}": "Consulter une facture",
      "POST /api/billing/invoices/{invoiceId}/finalize": "Émettre une facture brouillon",
      "POST /api/billing/invoices/{invoiceId}/payments": "Enregistrer un paiement",
      "GET /api/companies": "Lister les émetteurs de facture",
      "POST /api/companies": "Créer un émetteur de facture",
      "GET /api/companies/{companyId}": "Consulter un émetteur de facture",
      "GET /api/customers": "Lister les clients facturés",
      "POST /api/customers": "Créer un client facturé",
      "GET /api/customers/{customerId}": "Consulter un client facturé",
      "GET /api/catalog/products": "Lister les produits facturables",
      "POST /api/catalog/products": "Créer un produit facturable",
      "GET /api/catalog/products/{productId}": "Consulter un produit facturable",
      "GET /api/reference-data/tax-rates": "Lister les taux de taxe",
      "POST /api/reference-data/tax-rates": "Créer un taux de taxe",
      "GET /api/reference-data/tax-rates/{taxRateId}": "Consulter un taux de taxe"
    },
    operationDescriptions: {
      "POST /api/auth/token":
        "Authentifie un utilisateur et retourne un Bearer token. Utilisez ce token dans l'en-tête Authorization pour appeler les endpoints protégés.",
      "GET /api/auth/users":
        "Retourne les comptes API capables de s'authentifier sur la démo. Cet endpoint est réservé aux administrateurs.",
      "POST /api/auth/users":
        "Crée un compte API avec un rôle et un statut actif. Le mot de passe est hashé avant stockage.",
      "PATCH /api/auth/users/{userId}":
        "Met à jour un compte API, par exemple pour changer son mot de passe, son rôle ou désactiver l'accès.",
      "GET /health": "Vérifie rapidement que le processus HTTP répond.",
      "GET /ready":
        "Vérifie que l'application a terminé son démarrage et peut joindre MongoDB avant de recevoir du trafic.",
      "GET /api/billing/invoices":
        "Recherche les factures avec des filtres optionnels: émetteur, client, statut de facture, statut de paiement et pagination.",
      "POST /api/billing/invoices":
        "Crée une facture brouillon encore modifiable avant son émission officielle.",
      "GET /api/billing/invoices/{invoiceId}":
        "Retourne la facture telle qu'elle est exposée aux consommateurs de l'API: statut, montants, client, émetteur et informations légales une fois émise.",
      "POST /api/billing/invoices/{invoiceId}/finalize":
        "Émet une facture brouillon. L'opération attribue la référence officielle, verrouille les informations client et émetteur, puis rend la facture immuable.",
      "POST /api/billing/invoices/{invoiceId}/payments":
        "Enregistre un paiement sur une facture émise. La référence externe permet d'éviter l'enregistrement accidentel d'un doublon.",
      "GET /api/metrics":
        "Retourne les compteurs opérationnels du processus API courant: trafic HTTP, authentification et rate limiting. Cet endpoint est réservé aux administrateurs.",
      "GET /api/companies": "Liste les organisations qui peuvent émettre des factures via l'API.",
      "POST /api/companies":
        "Crée un émetteur de facture avec son identité légale, son adresse et ses mentions légales.",
      "GET /api/companies/{companyId}":
        "Retourne un émetteur de facture et les informations légales utilisées lors de l'émission.",
      "GET /api/customers": "Liste les clients pouvant recevoir des factures.",
      "POST /api/customers":
        "Crée un profil client avec ses informations de contact et son adresse de facturation.",
      "GET /api/customers/{customerId}": "Retourne un profil client facturé.",
      "GET /api/catalog/products":
        "Liste les produits ou services sélectionnables dans les lignes de facture.",
      "POST /api/catalog/products":
        "Crée un produit facturable avec un prix par défaut, une devise et une référence de taux de taxe.",
      "GET /api/catalog/products/{productId}": "Retourne un produit ou service facturable.",
      "GET /api/reference-data/tax-rates":
        "Liste les taux de taxe disponibles pour les produits et lignes de facture, avec filtre optionnel par pays ou statut actif.",
      "POST /api/reference-data/tax-rates":
        "Crée une référence de taux de taxe utilisable par les produits et les lignes de facture.",
      "GET /api/reference-data/tax-rates/{taxRateId}": "Retourne une référence de taux de taxe."
    }
  }
} as const;
