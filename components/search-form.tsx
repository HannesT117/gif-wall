import { useRouter } from "next/router";
import { useState, type SubmitEvent } from "react";
import styles from "../styles/Home.module.css";

export const SearchForm = () => {
  const router = useRouter();
  const [searchTerms, setSearchTerms] = useState("");
  const [rating, setRating] = useState("pg");

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = searchTerms.trim();
    if (q) {
      router.push({ pathname: "/", query: { q, rating } });
    }
  };

  return (
    <div className={styles.searchContainer}>
      <form onSubmit={handleSubmit} className={styles.searchForm}>
        <input
          type="text"
          value={searchTerms}
          onChange={(e) => setSearchTerms(e.target.value)}
          placeholder="party,celebration,cats"
          className={styles.searchInput}
          autoFocus
        />
        <p className={styles.helperText}>
          Enter search terms separated by commas (no spaces)
        </p>
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className={styles.ratingSelect}
        >
          <option value="g">G - General Audiences</option>
          <option value="pg">PG - Parental Guidance</option>
          <option value="pg-13">PG-13 - Parents Strongly Cautioned</option>
          <option value="r">R - Restricted</option>
        </select>
        <button type="submit" className={styles.searchButton}>
          Start GIF Wall
        </button>
      </form>
    </div>
  );
};
