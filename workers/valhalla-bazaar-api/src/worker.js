/**
 * Valhalla Bazaar API - Main Entry Point
 * Modular architecture: constants, utils, translation, stores, news, handlers
 */

import { corsHeaders, jsonResponse } from "./utils.js";
import { WORKER_VERSION } from "./constants.js";
import { translateBatch } from "./translation.js";
import { handleAvaMovie, handleFarsisaz, handleGo, handleSearch, handleLiveNews } from "./handlers.js";

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (request.method !== "GET") {
      return jsonResponse({ error: "Method Not Allowed" }, 405);
    }

    const url = new URL(request.url);
    
    // Health check
    if (url.pathname === "/health" || url.pathname === "/") {
      return jsonResponse(
        {
          ok: true,
          service: "valhalla-bazaar-api",
          version: 6,
          sources: ["torob-agg", "technolife", "basalam", "exogame", "fafait", "call2tech", "loadingpc", "amiranexp", "hamora", "avamovie", "farsisaz", "news-live"],
          time: new Date().toISOString(),
        },
        200,
        30
      );
    }

    // Direct handlers (no cache)
    if (url.pathname === "/go") {
      return handleGo(url);
    }

    // Cached endpoints
    const cache = caches.default;
    const cacheKey = new Request(`${url.toString()}&v=${WORKER_VERSION}`, { method: "GET" });
    const forceRefresh = url.searchParams.get("force") === "1";
    
    if (!forceRefresh) {
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
    }

    let response;
    if (url.pathname === "/search") {
      response = await handleSearch(url);
    } else if (url.pathname === "/avamovie") {
      response = await handleAvaMovie();
    } else if (url.pathname === "/farsisaz") {
      response = await handleFarsisaz();
    } else if (url.pathname === "/news-live") {
      response = await handleLiveNews(url, env, { translateBatchFn: translateBatch });
    } else {
      response = jsonResponse({ error: "Not Found" }, 404);
    }

    if (response.status === 200 && !forceRefresh) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  },
};