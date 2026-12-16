# CiteReady Labs MCP Server & CLI (`citeready-mcp`)

[![MCP Compatible](https://img.shields.io/badge/MCP-2025--03--26-blue)](https://modelcontextprotocol.io)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](https://github.com/citeready/citeready-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Zero-dependency **Model Context Protocol (MCP)** server and CLI for **Claude Desktop, Cursor, Windsurf, Cline, and n8n** — built by **[CiteReady Labs](https://citeready-cez.pages.dev)** ([Apify Storefront: `apify.com/citeready`](https://apify.com/citeready)).

- **Works instantly with ZERO API key**: `citeready_quick_audit` runs a live <2-second diagnostic on any public domain (`/llms.txt`, `GPTBot`/`ClaudeBot`/`PerplexityBot` blocks, `JSON-LD` schemas, EU EAA `WCAG 2.2`, `HSTS`/`CSP`, Google `Consent Mode v2`, `SPF`/`DMARC`, Meta/Google/TikTok ad pixels, Shopify/CMS tech stack, and verified public emails).
- **4 Free Batch Actors ($0.00 Actor fee) + 16 Bulk Enterprise Actors**: Add a free `APIFY_TOKEN` ([get $5/mo free Apify credits](https://apify.com/citeready)) to batch-scan 15–50,000 domains directly from your AI agent!

---

## 1-Click Setup (Claude Desktop / Cursor / Windsurf — Works Right Now via GitHub!)

Paste this into your `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "citeready": {
      "command": "npx",
      "args": ["-y", "github:citeready/citeready-mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_OPTIONAL_APIFY_TOKEN"
      }
    }
  }
}
```

### Direct CLI Usage (Zero Install Needed!)

```bash
npx -y github:citeready/citeready-mcp --audit https://shopify.com
```

---

## Included 21 MCP Tools

| Tool Name | Tier | What It Audits / Extracts |
| :--- | :---: | :--- |
| `citeready_quick_audit` | **100% Free (No Key)** | Instant single-domain AI Search (`llms.txt`), Security (`HSTS`/`CSP`), GDPR `Consent Mode v2`, `SPF`/`DMARC`, Ad Pixels & Email scan |
| `citeready_free_website_email_tech_batch` | **$0 Free Actor** | Batch website email (`cfemail` decoded), 6 social links, CMS & ad pixel scanner (up to 25 URLs/run) — [Apify Actor](https://apify.com/citeready/free-website-contact-email-social-tech-scanner) |
| `citeready_free_google_maps_pixel_batch` | **$0 Free Actor** | Google Maps lead email, social & missing Meta/Google ad pixel checker for SMMA/GoHighLevel (15 leads/run) — [Apify Actor](https://apify.com/citeready/free-google-maps-website-email-pixel-quick-checker) |
| `citeready_free_shopify_cro_batch` | **$0 Free Actor** | Free Shopify theme, Judge.me/Yotpo/Stamped.io reviews, Klarna/Afterpay BNPL & Klaviyo CRO scanner (15 stores/run) — [Apify Actor](https://apify.com/citeready/free-shopify-ecommerce-tech-cro-quick-scanner) |
| `citeready_free_ai_search_llms_eaa_batch` | **$0 Free Actor** | Free `llms.txt`, `GPTBot`/`OAI-SearchBot` & EU EAA `WCAG 2.2` compliance batch checker (15 URLs/run) — [Apify Actor](https://apify.com/citeready/free-ai-search-llms-txt-eaa-compliance-checker) |
| + **16 Bulk Cloud Pipelines** | Pay-Per-Event | Bulk `llms.txt`/GEO, ChatGPT Shopping `GTIN13` Feed, Broken Links/301 Chains, URL-to-Markdown RAG, HSTS/CSP MSP Leads, SPF/DMARC/BIMI, SaaS Pricing, BuiltWith Tech Stack, Consent Mode v2, `mcp.json`/`agent.json` Finder, ATS Hiring (`greenhouse.io`/`lever.co`/`ashbyhq`), Local SEO/Booking Widgets, Shopify CRO/StoreLeads, Podcast `<itunes:email>`, SSL/X509/Route53 Expiry & 50k Google Maps Enricher |

- **Interactive Free Web Scanner**: https://citeready-cez.pages.dev/free-audit.html
- **Full 20-Actor Apify Store**: https://apify.com/citeready
