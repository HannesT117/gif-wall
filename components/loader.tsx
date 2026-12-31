import styles from "../styles/Home.module.css";

export const Loader = () => (
  <div className={styles.loader__container}>
    <svg
      className={styles.pacman}
      viewBox="0 0 220 100"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="60" cy="50" r="25" fill="#FFD700" />
      <path
        className={styles.pacmanMouth}
        d="M 60 50 L 85 35 L 85 65 Z"
        fill="#1a1a1a"
      />
      <circle className={styles.dot} cx="110" cy="50" r="5" fill="#FFF" />
      <circle className={styles.dot} cx="140" cy="50" r="5" fill="#FFF" />
      <circle className={styles.dot} cx="170" cy="50" r="5" fill="#FFF" />
    </svg>
  </div>
);
