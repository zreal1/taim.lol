---
title: cf-tiny-analytics — Privacy-First Analytics for Cloudflare Workers
date: 2026-12-28
excerpt: A minimal, open-source analytics system that runs on your own Cloudflare Workers + KV with zero cookies, zero trackers, and a Zero Trust dashboard.
---

# cf-tiny-analytics

## Privacy-first, server-side analytics for Cloudflare Workers.

**cf-tiny-analytics** is a minimal, open-source analytics tool built for people who want simple traffic numbers without third-party trackers, cookies, or bloat.

Everything runs inside your own Cloudflare account using **Workers + KV**, with a clean private dashboard locked behind **Cloudflare Zero Trust Access**.

- Live launch page: [cfa.taim.lol](https://cfa.taim.lol)
- GitHub repository: [github.com/zreal1/cf-tiny-analytics](https://github.com/zreal1/cf-tiny-analytics)

## What It Does

- Runs on your own domain with any custom route prefix (e.g. `/_a`, `/_b`, `/_analytics`)
- Counts anonymous page views with zero cookies and zero third-party scripts
- Filters out automated bots and crawlers in memory
- Normalizes URLs so `/blog.html` and `/blog` count together
- Automatically syncs with your `sitemap.xml` so every page appears in the table — even with 0 views
- Optional **Unique Daily Visitors** toggle using a daily-rotating one-way SHA-256 hash (14-day TTL)
- Private `/stats` dashboard protected by **Cloudflare Zero Trust Access** (One-time PIN)

## Privacy

**taim (taim.lol)** has no connection to your deployment and cannot access any of your data, analytics, or Cloudflare account.

## Get Started

Use the built-in AI Agent Setup Prompt or deploy manually with Wrangler in a couple of minutes.

- Launch page & setup guide: [cfa.taim.lol](https://cfa.taim.lol)
- Source code: [github.com/zreal1/cf-tiny-analytics](https://github.com/zreal1/cf-tiny-analytics)
