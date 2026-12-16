#!/usr/bin/env node
/**
 * CiteReady Labs Official Zero-Dependency MCP Server & CLI (Node.js 18+)
 * Hosted at: https://citeready-cez.pages.dev/mcp/citeready-mcp-server.mjs
 * Apify Storefront: https://apify.com/citeready
 *
 * Protocol: Model Context Protocol (MCP) over stdio (JSON-RPC 2.0, 2024-11-05 / 2025-03-26)
 * Works immediately with ZERO API key for live single-URL diagnostics (`citeready_quick_audit`),
 * and connects directly to all 20 CiteReady Cloud Bulk & Free Batch Apify Actors when `APIFY_TOKEN` is set!
 *
 * Quick CLI Usage:
 *   node citeready-mcp-server.mjs --audit https://apify.com
 *   node citeready-mcp-server.mjs --print-config
 *   node citeready-mcp-server.mjs                (starts stdio MCP server for Claude Desktop / Cursor / Windsurf)
 */

import process from 'node:process';
import { fileURLToPath } from 'node:url';

const SERVER_NAME = 'citeready-labs-mcp';
const SERVER_VERSION = '3.0.0';
const QUICK_AUDIT_ENDPOINT = process.env.CITEREADY_API_ORIGIN || 'https://citeready-cez.pages.dev';
const APIFY_API_BASE = 'https://api.apify.com/v2';

const ALL_20_ACTOR_SLUGS = [
  'free-website-contact-email-social-tech-scanner',
  'free-google-maps-website-email-pixel-quick-checker',
  'free-shopify-ecommerce-tech-cro-quick-scanner',
  'free-ai-search-llms-txt-eaa-compliance-checker',
  'google-maps-website-email-pixel-agency-lead-enricher',
  'b2b-geo-ai-search-eaa-lead-auditor',
  'ai-shopping-product-schema-feed-auditor',
  'sitemap-redirect-chain-broken-link-seo-auditor',
  'rss-news-article-clean-markdown-extractor',
  'website-security-headers-csp-hsts-auditor',
  'b2b-email-spf-dmarc-dkim-bimi-deliverability-auditor',
  'saas-pricing-page-tier-monetization-extractor',
  'b2b-tech-stack-ad-pixel-martech-lead-detector',
  'gdpr-consent-mode-v2-cookie-cmp-lead-auditor',
  'ai-agent-a2a-mcp-openapi-endpoint-discoverer',
  'b2b-careers-hiring-ats-growth-signal-detector',
  'local-business-seo-nap-schema-booking-lead-auditor',
  'ecommerce-cro-reviews-bnpl-retention-lead-auditor',
  'podcast-youtube-rss-host-email-sponsor-extractor',
  'ssl-tls-certificate-expiry-dns-infrastructure-auditor',
];

const TOOLS = [
  {
    name: 'citeready_quick_audit',
    description:
      'FREE instant single-URL diagnostic (NO API token required). Scans any public domain in <2s for AI Search Readiness (/llms.txt, GPTBot/ClaudeBot/PerplexityBot robots.txt blocks, JSON-LD schemas), Security & Compliance (HSTS, CSP, X-Frame-Options, Google Consent Mode v2, Cookie CMP, SPF/DMARC), and Growth Signals (public emails, /contact page, Meta/Google/TikTok/LinkedIn ad pixels, Shopify/WordPress/Webflow tech stack) + matched Apify bulk pipelines.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'Public domain or URL to scan (e.g. "apify.com" or "https://shopify.com")',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'citeready_free_website_email_tech_batch',
    description:
      'Run CiteReady Free Actor #17 (citeready/free-website-contact-email-social-tech-scanner, $0.00 Actor fee, up to 25 URLs/run) to extract verified emails (/contact + Cloudflare cfemail decoding), 6 social media links, CMS/MarTech stack, ad pixels, DMARC & /llms.txt flags in batch.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Up to 25 public website URLs to batch-scan (e.g. ["https://apify.com", "https://linear.app"])',
        },
        crawlContactPage: {
          type: 'boolean',
          description: 'Also crawl /contact or /about page for verified business emails (default: true)',
        },
      },
      required: ['urls'],
    },
  },
  {
    name: 'citeready_free_google_maps_pixel_batch',
    description:
      'Run CiteReady Free Actor #18 (citeready/free-google-maps-website-email-pixel-quick-checker, $0.00 Actor fee, up to 15 leads/run) to check local business websites or an Apify Google Maps datasetId for verified emails, missing Meta/Google ad pixels, booking widgets & SMMA agency cold-email hooks.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Up to 15 business URLs (optional if googleMapsDatasetId is provided)',
        },
        googleMapsDatasetId: {
          type: 'string',
          description: 'Optional Apify dataset ID from compass/crawler-google-places',
        },
      },
    },
  },
  {
    name: 'citeready_free_shopify_cro_batch',
    description:
      'Run CiteReady Free Actor #19 (citeready/free-shopify-ecommerce-tech-cro-quick-scanner, $0.00 Actor fee, up to 15 stores/run) to detect Shopify theme, UGC review apps (Judge.me/Yotpo/Loox), BNPL (Klarna/Shop Pay/Afterpay), Klaviyo/SMS & CRO leaks.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Up to 15 Shopify, WooCommerce, or DTC store URLs',
        },
      },
      required: ['urls'],
    },
  },
  {
    name: 'citeready_free_ai_search_llms_eaa_batch',
    description:
      'Run CiteReady Free Actor #20 (citeready/free-ai-search-llms-txt-eaa-compliance-checker, $0.00 Actor fee, up to 15 URLs/run) to batch-audit /llms.txt, /llms-full.txt, AI bot robots.txt blocks, JSON-LD citation graphs & EU EAA WCAG 2.2 AA compliance.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Up to 15 public website URLs to audit for AI Search (GEO) & EU EAA compliance',
        },
      },
      required: ['urls'],
    },
  },
  {
    name: 'citeready_pro_google_maps_enricher',
    description:
      'Run Flagship Bulk Actor #16 (citeready/google-maps-website-email-pixel-agency-lead-enricher, $12/1k leads, up to 50,000 leads/run) with APIFY_TOKEN to enrich Google Maps scrapes or large URL lists with emails, socials, missing pixels, booking widgets & outreach copy.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of business URLs to enrich in bulk',
        },
        googleMapsDatasetId: {
          type: 'string',
          description: 'Optional Apify Google Maps Scraper datasetId to enrich directly',
        },
        onlyLeadsWithEmails: {
          type: 'boolean',
          description: 'Emit only leads where verified emails were discovered (default: false)',
        },
        maxLeads: {
          type: 'number',
          description: 'Maximum leads to process in this run (default: 250)',
        },
      },
    },
  },
  {
    name: 'citeready_pro_geo_llms_eaa_auditor',
    description:
      'Run Bulk Pro Actor #1 (citeready/b2b-geo-ai-search-eaa-lead-auditor, $15/1k domains) with APIFY_TOKEN to bulk-audit domains for /llms.txt, GPTBot/ClaudeBot access, WCAG 2.2 AA compliance, verified contacts, and auto-generated /llms.txt remediation packs.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of company domains or URLs to bulk-audit',
        },
        includeRemediationPack: {
          type: 'boolean',
          description: 'Generate starter /llms.txt and AI robots.txt patches per domain (default: true)',
        },
      },
      required: ['urls'],
    },
  },
  {
    name: 'citeready_run_any_actor',
    description:
      'Universal runner for any of the 20 CiteReady Labs Apify Store Actors (#1–#16 Bulk Pro + #17–#20 Free Batch Scanners) including Security Headers (#5), SPF/DMARC (#6), SaaS Pricing (#7), Tech Stack (#8), GDPR Consent Mode v2 (#9), A2A/MCP Discovery (#10), Hiring/ATS (#11), Local SEO (#12), Shopify CRO (#13), Podcast RSS Emails (#14), and SSL/TLS Expiry (#15).',
    inputSchema: {
      type: 'object',
      properties: {
        actorSlug: {
          type: 'string',
          enum: ALL_20_ACTOR_SLUGS,
          description: 'Exact CiteReady Actor slug under citeready/<actorSlug>',
        },
        input: {
          type: 'object',
          description: 'JSON input payload passed directly to the CiteReady Apify Actor (e.g. {"urls": ["https://apify.com"]})',
        },
      },
      required: ['actorSlug', 'input'],
    },
  },
];

async function runQuickAudit(targetUrl) {
  const endpoint = `${QUICK_AUDIT_ENDPOINT}/api/quick-audit?url=${encodeURIComponent(targetUrl)}`;
  const res = await fetch(endpoint, {
    headers: { Accept: 'application/json', 'User-Agent': `${SERVER_NAME}/${SERVER_VERSION}` },
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json();
  return data;
}

async function runApifyActor(actorSlug, inputPayload) {
  const token = (process.env.APIFY_TOKEN || process.env.APIFY_API_TOKEN || '').trim();
  const storeUrl = `https://apify.com/citeready/${actorSlug}`;

  if (!token) {
    // Graceful zero-token fallback: run up to 3 URLs via free /api/quick-audit so the user gets immediate value + exact Apify token setup instructions!
    const candidateUrls = Array.isArray(inputPayload?.urls)
      ? inputPayload.urls.slice(0, 3)
      : Array.isArray(inputPayload?.domains)
      ? inputPayload.domains.slice(0, 3)
      : [];

    const fallbackPreviews = [];
    for (const u of candidateUrls) {
      try {
        fallbackPreviews.push(await runQuickAudit(u));
      } catch (e) {
        fallbackPreviews.push({ url: u, error: String(e.message || e) });
      }
    }

    return {
      mode: 'FREE_PREVIEW_NO_APIFY_TOKEN_SET',
      notice: `APIFY_TOKEN environment variable is not configured yet. Ran instant free preview (${fallbackPreviews.length} URL(s)) via CiteReady Edge API.`,
      howToUnlockBulkCloudRuns: [
        `1. Run directly in your browser on Apify Store ($5/mo free credits included): ${storeUrl}`,
        '2. Or copy your free Apify API token from https://console.apify.com/settings/integrations and add `"env": { "APIFY_TOKEN": "apify_api_..." }` to your MCP config to unlock 15–50,000+ URL cloud batch runs.',
      ],
      actorStoreUrl: storeUrl,
      prefilledApifyInput: inputPayload,
      instantPreviewResults: fallbackPreviews,
    };
  }

  const syncUrl = `${APIFY_API_BASE}/acts/citeready~${encodeURIComponent(actorSlug)}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&timeout=120`;
  const res = await fetch(syncUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(inputPayload || {}),
    signal: AbortSignal.timeout(130000),
  });

  const text = await res.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { rawResponse: text.slice(0, 4000) };
  }

  if (!res.ok) {
    return {
      ok: false,
      httpStatus: res.status,
      actor: `citeready/${actorSlug}`,
      actorStoreUrl: storeUrl,
      error: parsed,
    };
  }

  return {
    ok: true,
    actor: `citeready/${actorSlug}`,
    actorStoreUrl: storeUrl,
    itemCount: Array.isArray(parsed) ? parsed.length : 1,
    items: parsed,
  };
}

async function handleToolCall(name, args = {}) {
  switch (name) {
    case 'citeready_quick_audit': {
      const result = await runQuickAudit(args.url);
      return result;
    }
    case 'citeready_free_website_email_tech_batch':
      return runApifyActor('free-website-contact-email-social-tech-scanner', {
        urls: args.urls || [],
        maxUrls: 25,
        crawlContactPage: args.crawlContactPage !== false,
      });
    case 'citeready_free_google_maps_pixel_batch':
      return runApifyActor('free-google-maps-website-email-pixel-quick-checker', {
        ...(args.urls ? { urls: args.urls } : {}),
        ...(args.googleMapsDatasetId ? { googleMapsDatasetId: args.googleMapsDatasetId } : {}),
        maxLeads: 15,
      });
    case 'citeready_free_shopify_cro_batch':
      return runApifyActor('free-shopify-ecommerce-tech-cro-quick-scanner', {
        urls: args.urls || [],
        maxStores: 15,
      });
    case 'citeready_free_ai_search_llms_eaa_batch':
      return runApifyActor('free-ai-search-llms-txt-eaa-compliance-checker', {
        urls: args.urls || [],
        maxUrls: 15,
      });
    case 'citeready_pro_google_maps_enricher':
      return runApifyActor('google-maps-website-email-pixel-agency-lead-enricher', {
        ...(args.urls ? { urls: args.urls } : {}),
        ...(args.googleMapsDatasetId ? { googleMapsDatasetId: args.googleMapsDatasetId } : {}),
        onlyLeadsWithEmails: Boolean(args.onlyLeadsWithEmails),
        maxLeads: Number(args.maxLeads || 250),
        maxConcurrency: 15,
      });
    case 'citeready_pro_geo_llms_eaa_auditor':
      return runApifyActor('b2b-geo-ai-search-eaa-lead-auditor', {
        urls: args.urls || [],
        crawlContactPage: true,
        includeRemediationPack: args.includeRemediationPack !== false,
        maxConcurrency: 10,
      });
    case 'citeready_run_any_actor':
      return runApifyActor(args.actorSlug, args.input || {});
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// ------------------------------------------------------------------
// STDIO JSON-RPC 2.0 MCP TRANSPORT (Supports Line-JSON & Content-Length)
// ------------------------------------------------------------------
let framingMode = 'line'; // 'line' (MCP 2024-11-05+ standard) or 'lsp' (Content-Length header)

function sendJsonRpc(msg) {
  const json = JSON.stringify(msg);
  if (framingMode === 'lsp') {
    const byteLen = Buffer.byteLength(json, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
  } else {
    process.stdout.write(json + '\n');
  }
}

async function processRpcMessage(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;

  // Notifications have no id -> never send a response
  if (id === undefined || id === null) {
    return;
  }

  try {
    if (method === 'initialize') {
      const requestedVersion = params?.protocolVersion || '2024-11-05';
      const negotiated = ['2024-11-05', '2025-03-26', '2025-06-18'].includes(requestedVersion)
        ? requestedVersion
        : '2024-11-05';
      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: negotiated,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: {
            name: SERVER_NAME,
            version: SERVER_VERSION,
          },
        },
      });
      return;
    }

    if (method === 'ping') {
      sendJsonRpc({ jsonrpc: '2.0', id, result: {} });
      return;
    }

    if (method === 'tools/list') {
      sendJsonRpc({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      try {
        const output = await handleToolCall(toolName, toolArgs);
        sendJsonRpc({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
            isError: output && output.ok === false ? true : false,
          },
        });
      } catch (toolErr) {
        sendJsonRpc({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify({ ok: false, error: String(toolErr.message || toolErr) }) }],
            isError: true,
          },
        });
      }
      return;
    }

    if (method === 'resources/list') {
      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          resources: [
            {
              uri: 'citeready://catalog/20-actors',
              name: 'CiteReady Labs 20 Apify Store B2B Actors (4 Free + 16 Bulk Pro)',
              mimeType: 'application/json',
              description: 'Complete directory of CiteReady Labs free batch scanners and bulk B2B enrichment APIs on Apify Store.',
            },
          ],
        },
      });
      return;
    }

    if (method === 'resources/read') {
      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri: params?.uri || 'citeready://catalog/20-actors',
              mimeType: 'application/json',
              text: JSON.stringify(
                {
                  storefront: 'https://apify.com/citeready',
                  freeInteractiveAudit: 'https://citeready-cez.pages.dev/free-audit.html',
                  openApiSchema: 'https://citeready-cez.pages.dev/openapi.json',
                  actors: ALL_20_ACTOR_SLUGS.map((s) => ({
                    slug: `citeready/${s}`,
                    url: `https://apify.com/citeready/${s}`,
                  })),
                },
                null,
                2
              ),
            },
          ],
        },
      });
      return;
    }

    if (method === 'prompts/list') {
      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          prompts: [
            {
              name: 'b2b-domain-teardown',
              description: 'Run a live AI Search (llms.txt), Security Headers, Consent Mode v2 & Ad Pixel teardown on any prospect domain.',
              arguments: [{ name: 'domain', description: 'Target company domain (e.g. shopify.com)', required: true }],
            },
          ],
        },
      });
      return;
    }

    if (method === 'prompts/get') {
      const domain = params?.arguments?.domain || 'example.com';
      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          description: `Live CiteReady B2B diagnostic teardown for ${domain}`,
          messages: [
            {
              role: 'user',
              content: {
                type: 'text',
                text: `Call citeready_quick_audit on "${domain}", summarize its AI Search (/llms.txt, AI bots, JSON-LD), Security & GDPR Consent Mode v2 posture, and Growth/Tech Stack signals, then draft a 3-sentence B2B outreach email and recommend the matching bulk CiteReady Apify Actor.`,
              },
            },
          ],
        },
      });
      return;
    }

    sendJsonRpc({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    sendJsonRpc({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: String(err.message || err) },
    });
  }
}

function startStdioServer() {
  let rawBuf = Buffer.alloc(0);

  process.stdin.on('data', (chunk) => {
    rawBuf = Buffer.concat([rawBuf, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);

    while (rawBuf.length > 0) {
      const preview = rawBuf.subarray(0, Math.min(rawBuf.length, 64)).toString('utf8');
      if (/^Content-Length:/i.test(preview)) {
        framingMode = 'lsp';
        const sepIdx = rawBuf.indexOf('\r\n\r\n');
        if (sepIdx === -1) break;
        const headerStr = rawBuf.subarray(0, sepIdx).toString('utf8');
        const m = headerStr.match(/Content-Length:\s*(\d+)/i);
        if (!m) {
          rawBuf = rawBuf.subarray(sepIdx + 4);
          continue;
        }
        const bodyLen = Number(m[1]);
        const totalLen = sepIdx + 4 + bodyLen;
        if (rawBuf.length < totalLen) break;
        const jsonStr = rawBuf.subarray(sepIdx + 4, totalLen).toString('utf8');
        rawBuf = rawBuf.subarray(totalLen);
        try {
          processRpcMessage(JSON.parse(jsonStr));
        } catch {}
      } else {
        const nlIdx = rawBuf.indexOf('\n');
        if (nlIdx === -1) break;
        const line = rawBuf.subarray(0, nlIdx).toString('utf8').trim();
        rawBuf = rawBuf.subarray(nlIdx + 1);
        if (!line) continue;
        try {
          processRpcMessage(JSON.parse(line));
        } catch {}
      }
    }
  });

  process.stdin.resume();
}

// ------------------------------------------------------------------
// CLI ENTRYPOINT (--audit / --print-config / --help / default stdio)
// ------------------------------------------------------------------
const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log(`CiteReady Labs MCP Server & CLI v${SERVER_VERSION}
  1) Start MCP Server (Claude Desktop / Cursor / Windsurf stdio):
     node citeready-mcp-server.mjs

  2) Run Instant Free Live URL Audit from Terminal (0 API Key):
     node citeready-mcp-server.mjs --audit https://apify.com

  3) Print Claude Desktop & Cursor MCP JSON Config:
     node citeready-mcp-server.mjs --print-config

Docs & Bulk Cloud Actors: https://citeready-cez.pages.dev/mcp/ | https://apify.com/citeready`);
  process.exit(0);
} else if (argv.includes('--print-config')) {
  const scriptPath = fileURLToPath(import.meta.url);
  console.log(
    JSON.stringify(
      {
        mcpServers: {
          citeready: {
            command: 'node',
            args: [scriptPath],
            env: {
              APIFY_TOKEN: 'OPTIONAL_YOUR_APIFY_TOKEN_FOR_BULK_RUNS',
            },
          },
        },
      },
      null,
      2
    )
  );
  process.exit(0);
} else if (argv.includes('--audit')) {
  const idx = argv.indexOf('--audit');
  const target = argv[idx + 1] || 'https://apify.com';
  const result = await runQuickAudit(target);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
} else {
  startStdioServer();
}
