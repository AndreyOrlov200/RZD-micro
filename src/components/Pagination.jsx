import styles from './Pagination.module.css'

function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (currentPage <= 4) return [1, 2, 3, 4, 5, 'end', totalPages]
  if (currentPage >= totalPages - 3) {
    return [1, 'start', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }

  return [1, 'start', currentPage - 1, currentPage, currentPage + 1, 'end', totalPages]
}

export function Pagination({ currentPage, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className={styles.pagination} aria-label="Страницы каталога">
      <button
        className={styles.control}
        type="button"
        disabled={currentPage === 1}
        onClick={() => onChange(currentPage - 1)}
        aria-label="Предыдущая страница"
        aria-controls="train-list"
      >
        <span aria-hidden="true">←</span>
        <span className={styles.controlLabel}>Назад</span>
      </button>

      <div className={styles.pages}>
        {getPageItems(currentPage, totalPages).map((item) => (
          typeof item === 'number' ? (
            item === currentPage ? (
              <span
                className={`${styles.page} ${styles.activePage}`}
                key={item}
                aria-label={`Страница ${item}`}
                aria-current="page"
              >
                {item}
              </span>
            ) : (
              <button
                className={styles.page}
                type="button"
                key={item}
                onClick={() => onChange(item)}
                aria-label={`Страница ${item}`}
                aria-controls="train-list"
              >
                {item}
              </button>
            )
          ) : (
            <span className={styles.ellipsis} key={item} aria-hidden="true">…</span>
          )
        ))}
      </div>

      <span className={styles.status} aria-live="polite">
        Страница {currentPage} из {totalPages}
      </span>

      <button
        className={styles.control}
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onChange(currentPage + 1)}
        aria-label="Следующая страница"
        aria-controls="train-list"
      >
        <span className={styles.controlLabel}>Вперёд</span>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  )
}
