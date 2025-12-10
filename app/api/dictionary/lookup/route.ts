import { NextResponse } from "next/server";

type Provider = "OXFORD" | "WORDSAPI" | "FREE";

async function fetchOxford(word: string) {
  const appId = process.env.OXFORD_APP_ID;
  const appKey = process.env.OXFORD_APP_KEY;
  if (!appId || !appKey) throw new Error("Oxford credentials missing");

  const lang = process.env.OXFORD_LANG || "en-gb";
  const url = `https://od-api.oxforddictionaries.com/api/v2/entries/${encodeURIComponent(lang)}/${encodeURIComponent(
    word.toLowerCase(),
  )}`;

  const res = await fetch(url, { headers: { app_id: appId, app_key: appKey } });
  if (!res.ok) throw new Error(`Oxford API error ${res.status}`);
  return res.json();
}

async function fetchWordsAPI(word: string) {
  const key = process.env.WORDSAPI_KEY;
  const host = process.env.WORDSAPI_HOST || "wordsapiv1.p.rapidapi.com";
  if (!key) throw new Error("WordsAPI key missing");

  const url = `https://${host}/words/${encodeURIComponent(word)}/definitions`;
  const res = await fetch(url, { headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": host } });
  if (!res.ok) throw new Error(`WordsAPI error ${res.status}`);
  return res.json();
}

async function fetchFree(word: string) {
  const apiUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  const res = await fetch(apiUrl);
  if (!res.ok) throw new Error(`Free API error ${res.status}`);
  return res.json();
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const word = searchParams.get("word")?.trim();

    if (!word) return NextResponse.json({ error: "missing 'word' query" }, { status: 400 });

    const providerEnv = (process.env.DICT_PROVIDER || "FREE").toUpperCase();
    let provider: Provider = "FREE";
    if (providerEnv === "OXFORD") provider = "OXFORD";
    else if (providerEnv === "WORDSAPI") provider = "WORDSAPI";

    let data: any;
    try {
      if (provider === "OXFORD") {
        data = await fetchOxford(word);
      } else if (provider === "WORDSAPI") {
        data = await fetchWordsAPI(word);
      } else {
        data = await fetchFree(word);
      }
    } catch (upErr) {
      // If configured provider fails, fall back to free provider
      if (provider !== "FREE") {
        try {
          const fallback = await fetchFree(word);
          return NextResponse.json({ provider, fallback }, { status: 200 });
        } catch (fbErr: any) {
          return NextResponse.json({ error: fbErr?.message ?? String(fbErr) }, { status: 502 });
        }
      }
      return NextResponse.json({ error: (upErr as any)?.message ?? String(upErr) }, { status: 502 });
    }

    return NextResponse.json({ provider, data }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "unknown error" }, { status: 500 });
  }
}
