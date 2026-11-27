import styles from './EventHistory.module.css'

export interface EventHistoryEntry {
  readonly id: string
  readonly kind: string
  readonly time: number
  readonly summary: string
}

interface EventHistoryProps {
  readonly entries: readonly EventHistoryEntry[]
}

export function EventHistory({ entries }: EventHistoryProps) {
  return (
    <section className={styles.history} aria-labelledby="event-history-title">
      <h2 id="event-history-title" className={styles.title}>Event history</h2>
      {entries.length === 0 ? (
        <p className={styles.empty}>No events applied yet. Start an action to begin.</p>
      ) : (
        <ol className={styles.list}>
          {entries.map((entry, index) => (
            <li key={entry.id} data-event-id={entry.id} className={styles.event}>
              <div className={styles.eventHeading}>
                <span>{index + 1}. {entry.kind}</span>
                <time>{entry.time} ms</time>
              </div>
              <p>{entry.summary}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
