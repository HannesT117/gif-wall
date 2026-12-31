import type { NextApiRequest, NextApiResponse } from "next";

import { searchGifs, type Gif } from "../../lib/giphy";
import { getQueryValue } from "../../lib/query";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Gif[] | { error: string }>,
) {
  const q = getQueryValue(req.query.q);
  if (!q) {
    res.status(400).json({ error: "The query parameter q is required." });
    return;
  }

  try {
    res.status(200).json(await searchGifs(q, getQueryValue(req.query.rating)));
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Could not load gifs from Giphy." });
  }
}
