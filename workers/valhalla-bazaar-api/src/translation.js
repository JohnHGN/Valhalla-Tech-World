/**
 * Valhalla Bazaar API - Gemini Translation Module
 */

import { decodeHtmlEntities } from "./utils.js";

export function isValidGeminiKey(apiKey) {
  return apiKey && !apiKey.includes("YOUR_") && !apiKey.includes("PLACEHOLDER") && apiKey.length >= 20;
}

export async function translateWithGemini(texts, targetLang = "fa", env) {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey || !texts?.length) {
    console.warn("Gemini: missing apiKey or empty texts");
    return null;
  }
  if (!isValidGeminiKey(apiKey)) {
    console.warn("Gemini API key appears to be a placeholder, skipping");
    return null;
  }

  const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const baseUrl = "https://generativelanguage.googleapis.com/v1beta/models";
  const prompt = `Translate the following texts to natural, fluent ${targetLang === "fa" ? "Persian" : targetLang}. Return ONLY a JSON array of translated strings in the same order. No explanations, no markdown, no extra text.\n\nTexts:\n${texts.map((t, i) => `${i + 1}. ${t}`).join("\n")}`;

  try {
    const res = await fetch(
      `${baseUrl}/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            topP: 0.9,
            maxOutputTokens: 4096,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn(`Gemini API error: ${res.status} ${res.statusText} - ${errText.slice(0, 500)}`);
      return null;
    }

    const data = await res.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!content) {
      console.warn("Gemini: empty content in response", JSON.stringify(data).slice(0, 500));
      return null;
    }

    let translations;
    try {
      translations = JSON.parse(content);
    } catch {
      // Handle markdown code blocks: ```json\n[...]\n``` or ```\n[...]\n```
      const markdownMatch = content.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/);
      if (markdownMatch) {
        try {
          translations = JSON.parse(markdownMatch[1]);
        } catch {
          // fallback to bracket match
        }
      }
      if (!translations) {
        const bracketMatch = content.match(/\[[\s\S]*\]/);
        if (bracketMatch) {
          try {
            translations = JSON.parse(bracketMatch[0]);
          } catch {
            // ignore
          }
        }
      }
    }

    if (Array.isArray(translations) && translations.length === texts.length) {
      return translations.map(t => decodeHtmlEntities(String(t).trim()));
    }
    console.warn(`Gemini translation count mismatch: expected ${texts.length}, got ${translations?.length}`, content.slice(0, 300));
    return null;
  } catch (e) {
    console.warn("Gemini translation failed:", e.message, e.stack);
    return null;
  }
}

export async function translateBatchGemini(texts, targetLang, env, batchSize = 8) {
  const apiKey = env.GEMINI_API_KEY;
  if (!isValidGeminiKey(apiKey) || !texts?.length) {
    if (!isValidGeminiKey(apiKey)) console.warn("GEMINI_API_KEY invalid or placeholder, skipping batch translation");
    return null;
  }

  console.log(`Gemini: translating ${texts.length} items in batches of ${batchSize} (model: ${env.GEMINI_MODEL || "gemini-3.5-flash-lite"})`);
  const allResults = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    console.log(`Gemini: batch ${Math.floor(i/batchSize)+1}/${Math.ceil(texts.length/batchSize)} (${batch.length} items)`);
    const batchResult = await translateWithGemini(batch, targetLang, env);
    if (batchResult) {
      allResults.push(...batchResult);
    } else {
      console.warn(`Gemini batch translation failed at index ${i}, aborting`);
      return null;
    }
    if (i + batchSize < texts.length) {
      await new Promise(r => setTimeout(r, 200));
    }
  }
  console.log(`Gemini: completed ${allResults.length}/${texts.length} translations`);
  return allResults.length === texts.length ? allResults : null;
}

export async function translateBatch(texts, targetLang = "fa", env) {
  if (!texts?.length) return [];

  if (isValidGeminiKey(env?.GEMINI_API_KEY)) {
    console.log("Gemini: starting batch translation");
    const batchResult = await translateBatchGemini(texts, targetLang, env, 8);
    if (batchResult) {
      console.log("Gemini: batch translation succeeded");
      return batchResult;
    }
    console.warn("Gemini: batch translation returned null");
  } else {
    console.warn("GEMINI_API_KEY invalid or placeholder, skipping translation");
  }

  console.warn("Gemini translation unavailable, returning null for all items");
  return texts.map(() => null);
}