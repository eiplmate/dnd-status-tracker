import { useState } from 'react'
import { activeReminders } from '../combatLogic'
import type { CombatState } from '../types'
import { RemindersQueue } from './RemindersQueue'

interface CombatBoardProps {
  combat: CombatState
  onNext: () => void
  onPrev: () => void
  onSelectCombatant: (id: string) => void
  onMoveCombatant: (id: string, direction: 'up' | 'down') => void
  onAddEnemy: (name: string) => void
  onRemoveCombatant: (id: string) => void
  onReminderRemoved: (id: string) => void
  onReminderKeep: (id: string) => void
  onReminderSkip: (id: string) => void
  onReminderDismiss: (id: string) => void
  onEndCombat: () => void
  onEditParty: () => void
}

export function CombatBoard({
  combat,
  onNext,
  onPrev,
  onSelectCombatant,
  onMoveCombatant,
  onAddEnemy,
  onRemoveCombatant,
  onReminderRemoved,
  onReminderKeep,
  onReminderSkip,
  onReminderDismiss,
  onEndCombat,
  onEditParty,
}: CombatBoardProps) {
  const [enemyName, setEnemyName] = useState('')
  const [reorderMode, setReorderMode] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const current = combat.combatants[combat.turnIndex]
  const reminders = activeReminders(combat.reminders)

  const handleAddEnemy = () => {
    const trimmed = enemyName.trim()
    if (!trimmed) return
    onAddEnemy(trimmed)
    setEnemyName('')
  }

  return (
    <div className="screen combat-screen">
      <header className="combat-header">
        <div className="round-row">
          <span className="round-label">Round {combat.round}</span>
          <button
            type="button"
            className="btn btn-ghost btn-small menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            ⋮
          </button>
        </div>
        {menuOpen && (
          <div className="dropdown-menu">
            <button type="button" onClick={() => { setReorderMode((v) => !v); setMenuOpen(false) }}>
              {reorderMode ? 'Done reordering' : 'Reorder initiative'}
            </button>
            <button type="button" onClick={() => { onEditParty(); setMenuOpen(false) }}>
              Edit party
            </button>
            <button type="button" className="danger-text" onClick={() => { onEndCombat(); setMenuOpen(false) }}>
              End combat
            </button>
          </div>
        )}
        <p className="turn-label">
          {current ? (
            <>
              <span className="turn-who">{current.name}</span>
              <span className="turn-suffix">'s turn</span>
              {current.isMe && <span className="badge badge-me">You</span>}
            </>
          ) : (
            'No combatants'
          )}
        </p>
      </header>

      <section className="initiative-section">
        <div className="initiative-scroll">
          {combat.combatants.map((c, index) => {
            const isActive = index === combat.turnIndex
            return (
              <div key={c.id} className={`initiative-chip ${isActive ? 'active' : ''}`}>
                <button
                  type="button"
                  className="initiative-btn"
                  onClick={() => onSelectCombatant(c.id)}
                >
                  <span className="initiative-name">{c.name}</span>
                  <span className={`initiative-type ${c.type}`}>
                    {c.type === 'pc' ? 'PC' : 'NPC'}
                  </span>
                  {c.effects.length > 0 && (
                    <span className="effect-count">{c.effects.length}</span>
                  )}
                </button>
                {reorderMode && (
                  <div className="reorder-controls">
                    <button
                      type="button"
                      className="btn btn-ghost btn-tiny"
                      disabled={index === 0}
                      onClick={() => onMoveCombatant(c.id, 'up')}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-tiny"
                      disabled={index === combat.combatants.length - 1}
                      onClick={() => onMoveCombatant(c.id, 'down')}
                    >
                      ▼
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <RemindersQueue
        reminders={reminders}
        onRemoved={onReminderRemoved}
        onKeep={onReminderKeep}
        onSkip={onReminderSkip}
        onDismiss={onReminderDismiss}
      />

      <section className="add-enemy-section card">
        <label className="field-label" htmlFor="enemy-name">
          Add enemy mid-fight
        </label>
        <div className="inline-form">
          <input
            id="enemy-name"
            className="text-input"
            placeholder="Goblin, Wolf..."
            value={enemyName}
            onChange={(e) => setEnemyName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddEnemy()}
          />
          <button type="button" className="btn btn-secondary" onClick={handleAddEnemy}>
            + Add
          </button>
        </div>
      </section>

      <section className="combatant-summary">
        <h2 className="section-title">On the field</h2>
        <ul className="summary-list">
          {combat.combatants.map((c) => (
            <li key={c.id}>
              <button type="button" className="summary-row" onClick={() => onSelectCombatant(c.id)}>
                <div className="summary-main">
                  <span className="summary-name">{c.name}</span>
                  {c.isMe && <span className="badge badge-me">You</span>}
                </div>
                <div className="summary-effects">
                  {c.effects.length === 0 ? (
                    <span className="muted">No effects</span>
                  ) : (
                    c.effects.map((e) => (
                      <span key={e.id} className="effect-pill">
                        {e.name}
                      </span>
                    ))
                  )}
                </div>
              </button>
              {c.type === 'npc' && (
                <button
                  type="button"
                  className="btn btn-ghost btn-tiny remove-npc"
                  onClick={() => onRemoveCombatant(c.id)}
                  aria-label={`Remove ${c.name}`}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <footer className="turn-controls">
        <button type="button" className="btn btn-secondary btn-turn" onClick={onPrev}>
          ◀ Prev
        </button>
        <button type="button" className="btn btn-primary btn-turn btn-next" onClick={onNext}>
          Next ▶
        </button>
      </footer>
    </div>
  )
}
