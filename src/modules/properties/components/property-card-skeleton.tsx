import styles from "./property-card.module.css";

export default function PropertyCardSkeleton() {
  return (
    <div className={styles.card} data-variant="public" aria-hidden="true">
      <div className={styles.media}>
        <div className={styles.skeletonMedia} />
      </div>
      <div className={styles.body}>
        <div className={styles.type}><span className={styles.skeletonLine} style={{ width: "30%" }} /></div>
        <div className={styles.skeletonHeading}><span className={styles.skeletonLine} style={{ width: "75%" }} /></div>
        <div className={styles.location + " " + styles.skeletonLocation}><span className={styles.skeletonLine} style={{ width: "55%" }} /></div>
        <div className={styles.price}>
          <span className={styles.skeletonLine} style={{ width: "28%" }} />
          <span className={styles.skeletonLine} style={{ width: "48%", fontSize: "inherit" }} />
        </div>
        <ul className={styles.facts}>
          {Array.from({ length: 4 }, (_, index) => (
            <li key={index}><span className={styles.skeletonLine} style={{ width: "80px" }} /></li>
          ))}
        </ul>
        <div className={styles.footer}>
          <span className={styles.viewButton + " " + styles.skeletonButton} />
        </div>
      </div>
    </div>
  );
}
