import styles from './StatusBlock.module.css'

export function StatusBlock({ title, text, children }) {
  return (
    <section className={styles.statusBlock}>
      <div className={styles.rail} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </section>
  )
}
