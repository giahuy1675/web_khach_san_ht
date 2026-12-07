import { roomsPageContent } from "@/config/roomsPage";
import styles from "./RoomRules.module.css";

export default function RoomRules() {
  const { title, items } = roomsPageContent.detail.rules;

  return (
    <section className={styles.rules} aria-labelledby="room-rules-title">
      <h2 id="room-rules-title" className={styles.title}>{title}</h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <li className={styles.item} key={item.id}>
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
