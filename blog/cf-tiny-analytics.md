---
title: cf-tiny-analytics
date: 2026-12-28
excerpt: Privacy-first, server-side analytics system for Cloudflare Workers. Zero cookies, zero trackers, zero stored IP addresses.
---

# cf-tiny-analytics

## Privacy-first, server-side analytics for Cloudflare Workers.

**cf-tiny-analytics** is a lightweight, open-source analytics system that runs entirely on your own Cloudflare account using **Workers + KV**.

It gives you clean page-view stats and optional unique daily visitors without cookies, third-party scripts, or stored IP addresses.

[Launch Site (cfa.taim.lol)](https://cfa.taim.lol) | [View on GitHub](https://github.com/zreal1/cf-tiny-analytics)

## Features

- Same-origin endpoint on your own domain with any custom route prefix (e.g. `/_a`, `/_b`, `/_analytics`)
- Zero cookies and zero third-party trackers
- Automatic bot and crawler filtering
- Dashboard table synced directly with your `sitemap.xml` (shows every page, even with 0 views)
- Optional **Unique Daily Visitors** counter using a daily-rotating one-way SHA-256 hash (14-day TTL)
- Private dashboard locked behind **Cloudflare Zero Trust Access** (One-time PIN)

## Privacy

Everything runs inside your own Cloudflare account. **taim (taim.lol)** has no connection to your project and cannot access any of your data or analytics.

## Get Started

You can deploy it in a couple of minutes using the AI Agent Setup Prompt or manually with Wrangler — check the full guide at [cfa.taim.lol](https://cfa.taim.lol).
