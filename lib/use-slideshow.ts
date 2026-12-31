import { useEffect, useState } from "react";
import type { Gif } from "./giphy";

const REFETCH_AFTER_MS = 2 * 60 * 1000;
const RETRY_AFTER_MS = 30 * 1000;

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Loads a gif into the browser cache. Resolves to false if that fails. */
const preload = (url: string) =>
  new Promise<boolean>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });

const fetchGifs = async (searchUrl: string): Promise<Gif[]> => {
  const response = await fetch(searchUrl);
  if (!response.ok) {
    throw new Error(`Search failed with status ${response.status}`);
  }
  return response.json();
};

/**
 * Shows every gif for `interval` milliseconds. The next gif loads in the
 * background and only replaces the current one when it is ready. Gifs that
 * fail to load are skipped. New gifs are fetched when all have been shown.
 *
 * Returns null until the first gif is loaded.
 */
export const useSlideshow = (
  initialGifs: Gif[],
  searchUrl: string,
  interval: number,
) => {
  const [current, setCurrent] = useState<Gif | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      let gifs = initialGifs;
      let fetchedAt = Date.now();
      let displayed = Promise.resolve();

      while (!cancelled) {
        let shownCount = 0;

        for (const gif of gifs) {
          const isLoaded = await preload(gif.url);
          if (cancelled) return;
          if (!isLoaded) continue;

          await displayed;
          if (cancelled) return;

          setCurrent(gif);
          displayed = sleep(interval);
          shownCount++;
        }

        if (shownCount === 0) {
          await sleep(RETRY_AFTER_MS);
          if (cancelled) return;
        }

        // Short lists repeat for a while to save requests to the Giphy API
        if (shownCount === 0 || Date.now() - fetchedAt > REFETCH_AFTER_MS) {
          try {
            const newGifs = await fetchGifs(searchUrl);
            if (newGifs.length > 0) gifs = newGifs;
            fetchedAt = Date.now();
          } catch (error) {
            // Keep showing the gifs we already have
            console.error(error);
          }
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [initialGifs, searchUrl, interval]);

  return current;
};
