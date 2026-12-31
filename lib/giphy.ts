import { getRandomInt } from "./random-int";

export type Gif = { id: string; url: string };

type GiphyGif = {
  id: string;
  images: {
    original: {
      url: string;
      size?: string;
      webp?: string;
      webp_size?: string;
    };
  };
};

const ENDPOINT = "https://api.giphy.com/v1/gifs/search";
const RATINGS = ["g", "pg", "pg-13", "r"];
const TIMEOUT_MS = 10_000;
// How many random gifs compete for being shown first. The smallest one wins.
const FIRST_GIF_CANDIDATES = 10;

const request = async (url: URL): Promise<GiphyGif[]> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Giphy responded with status ${response.status}`);
  }

  const { data } = (await response.json()) as { data: GiphyGif[] };
  return data;
};

const shuffle = <T>(items: T[]) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

// WebP is the same animation in the same resolution, but a much smaller file.
const toSizedGif = ({ id, images: { original } }: GiphyGif) => ({
  id,
  url: original.webp || original.url,
  bytes: Number(original.webp ? original.webp_size : original.size) || Infinity,
});

const searchPhrase = async (q: string, rating: string, apiKey: string) => {
  const limit = Number(process.env.API_LIMIT) || 50;
  const offset = getRandomInt(10) * limit;

  const url = new URL(ENDPOINT);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("q", q);
  url.searchParams.set("rating", rating);
  url.searchParams.set("limit", `${limit}`);
  url.searchParams.set("offset", `${offset}`);

  const found = await request(url);

  if (offset > 0 && found.length < Math.max(limit - 10, 1)) {
    // Just show the first gifs found for the search without offset
    url.searchParams.set("offset", "0");
    return request(url);
  }

  return found;
};

/**
 * Finds gifs in random order. The first gif is a small one, so that it can be
 * shown quickly.
 */
export const searchGifs = async (q: string, rating?: string) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key for giphy has to be defined.");
  }

  const safeRating =
    rating && RATINGS.includes(rating) ? rating : process.env.RATING || "pg";
  const search = (phrase: string) => searchPhrase(phrase, safeRating, apiKey);

  let found = await search(q);

  // Giphy treats a list of terms as one phrase, which may not match anything
  const terms = new Set(
    q
      .split(",")
      .map((term) => term.trim())
      .filter(Boolean),
  );
  if (found.length === 0 && terms.size > 1) {
    const results = (await Promise.all([...terms].map(search))).flat();
    found = [...new Map(results.map((gif) => [gif.id, gif])).values()];
  }

  if (found.length === 0) {
    console.warn(`Giphy found no gifs for "${q}" with rating "${safeRating}".`);
  }

  const gifs = shuffle(found.map(toSizedGif));

  let first = 0;
  for (let i = 1; i < Math.min(gifs.length, FIRST_GIF_CANDIDATES); i++) {
    if (gifs[i].bytes < gifs[first].bytes) {
      first = i;
    }
  }
  if (first > 0) {
    [gifs[0], gifs[first]] = [gifs[first], gifs[0]];
  }

  return gifs.map(({ id, url }): Gif => ({ id, url }));
};
