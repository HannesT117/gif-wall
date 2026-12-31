import Image from "next/image";
import type { Gif } from "../lib/giphy";
import { useSlideshow } from "../lib/use-slideshow";
import styles from "../styles/Home.module.css";
import { Loader } from "./loader";

type Props = {
  gifs: Gif[];
  searchUrl: string;
  interval: number;
  message: string;
};

export const Slideshow = ({ gifs, searchUrl, interval, message }: Props) => {
  const current = useSlideshow(gifs, searchUrl, interval);
  // The first gif is part of the server response, so that the browser can load
  // it right away. It covers the loader as soon as there is something to show.
  const gif = current ?? gifs[0];

  if (!gif) {
    return <div>{message}</div>;
  }

  return (
    <>
      {!current && <Loader />}
      <Image
        className={styles.gif}
        src={gif.url}
        alt=""
        preload={!current}
        fill
        sizes="100vw"
      />
    </>
  );
};
