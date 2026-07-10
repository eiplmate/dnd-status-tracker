import type { Reminder } from '../types'

interface RemindersQueueProps {
  reminders: Reminder[]
  onRemoved: (id: string) => void
  onKeep: (id: string) => void
  onSkip: (id: string) => void
  onDismiss: (id: string) => void
}

export function RemindersQueue({
  reminders,
  onRemoved,
  onKeep,
  onSkip,
  onDismiss,
}: RemindersQueueProps) {
  if (reminders.length === 0) return null

  const pending = reminders.filter((r) => !r.skipped)
  const skipped = reminders.filter((r) => r.skipped)

  return (
    <section className="reminders-section">
      <h2 className="section-title">
        Reminders
        {pending.length > 0 && <span className="reminder-count">{pending.length}</span>}
      </h2>

      <ul className="reminder-list">
        {pending.map((reminder) => (
          <li key={reminder.id} className="reminder-card">
            <p className="reminder-message">{reminder.message}</p>
            {reminder.kind === 'save_check' ? (
              <div className="reminder-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-small"
                  onClick={() => onRemoved(reminder.id)}
                >
                  Removed
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  onClick={() => onKeep(reminder.id)}
                >
                  Still active
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  onClick={() => onSkip(reminder.id)}
                >
                  Skip
                </button>
              </div>
            ) : (
              <div className="reminder-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-small"
                  onClick={() => onDismiss(reminder.id)}
                >
                  OK
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  onClick={() => onSkip(reminder.id)}
                >
                  Skip
                </button>
              </div>
            )}
          </li>
        ))}

        {skipped.map((reminder) => (
          <li key={reminder.id} className="reminder-card skipped">
            <p className="reminder-message">{reminder.message}</p>
            <div className="reminder-actions">
              {reminder.kind === 'save_check' ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary btn-small"
                    onClick={() => onRemoved(reminder.id)}
                  >
                    Removed
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => onKeep(reminder.id)}
                  >
                    Still active
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-small"
                  onClick={() => onDismiss(reminder.id)}
                >
                  OK
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
