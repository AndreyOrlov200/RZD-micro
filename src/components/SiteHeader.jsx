import styles from './SiteHeader.module.css'

export function SiteHeader() {
  return (
    <header className={styles.siteHeader}>
      <div className={`container ${styles.inner}`}>
        <a className={styles.brand} href={import.meta.env.BASE_URL} aria-label="Турпоезда — на главную">
          <span className={styles.brandMark} aria-hidden="true"><span /></span>
          <span>Турпоезда</span>
        </a>
        <span className={styles.note}>Путешествия по России</span>
      </div>
    </header>
  )
}
