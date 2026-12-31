import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import { SearchForm } from "../components/search-form";
import { Slideshow } from "../components/slideshow";
import { searchGifs, type Gif } from "../lib/giphy";
import { getQueryValue } from "../lib/query";

const DEFAULT_INTERVAL_MS = 5000;

type Props = {
  search: {
    gifs: Gif[];
    searchUrl: string;
    interval: number;
    message: string;
  } | null;
};

export const getServerSideProps: GetServerSideProps<Props> = async ({
  query,
}) => {
  const q = getQueryValue(query.q);
  if (!q) {
    return { props: { search: null } };
  }

  const rating = getQueryValue(query.rating);
  const interval = Number.parseInt(getQueryValue(query.r));
  const params = new URLSearchParams(rating ? { q, rating } : { q });

  let gifs: Gif[] = [];
  let message = "no gifs found";
  try {
    gifs = await searchGifs(q, rating);
  } catch (error) {
    // The page still loads and tries again after a while
    console.error(error);
    message = "failed to load";
  }

  return {
    props: {
      search: {
        gifs,
        searchUrl: `/api/search?${params}`,
        interval: interval > 0 ? interval : DEFAULT_INTERVAL_MS,
        message,
      },
    },
  };
};

const Home = ({
  search,
}: InferGetServerSidePropsType<typeof getServerSideProps>) =>
  search ? <Slideshow key={search.searchUrl} {...search} /> : <SearchForm />;

export default Home;
