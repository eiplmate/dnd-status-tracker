import { useState } from 'react'
import { CONDITION_PRESETS, findConditionPreset, SAVE_TYPES } from '../presets'
import type { Combatant, DurationType, Effect, SaveTiming } from '../types'

interface CharacterPanelProps {
  combatant: Combatant
  onBack: () => void
  onRemoveEffect: (effectId: string) => void
  onAddEffect: (effect: Effect) => void
  createEffect: (
    name: string,
    description: string | undefined,
    saveType: string | undefined,
    saveTiming: SaveTiming,
    durationType: DurationType,
    roundsRemaining: number | undefined,
    note: string,
  ) => Effect
}

function formatTiming(timing: SaveTiming): string {
  switch (timing) {
    case 'end_of_turn':
      return 'End of turn'
    case 'start_of_turn':
      return 'Start of turn'
    case 'end_of_round':
      return 'End of round'
    default:
      return 'Manual only'
  }
}

function formatDuration(effect: Effect): string {
  if (effect.durationType === 'manual') return 'Until removed'
  const left = effect.roundsRemaining ?? 0
  return `${left} round${left === 1 ? '' : 's'} left`
}

function effectDescription(effect: Effect): string | undefined {
  return effect.description ?? findConditionPreset(effect.name)?.description
}

function EffectDescription({ text }: { text: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="effect-description">
      <button
        type="button"
        className="effect-description-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {open ? 'Hide rules' : 'Show rules'}
      </button>
      {open && (
        <div className="effect-description-body">
          {text.split('\n\n').map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      )}
    </div>
  )
}

export function CharacterPanel({
  combatant,
  onBack,
  onRemoveEffect,
  onAddEffect,
  createEffect,
}: CharacterPanelProps) {
  const [showAdd, setShowAdd] = useState(false)

  return (
    <div className="screen">
      <header className="screen-header row-header">
        <button type="button" className="btn btn-ghost back-btn" onClick={onBack}>
          ← Back
        </button>
        <div>
          <h1>{combatant.name}</h1>
          <p className="subtitle">
            {combatant.type === 'pc' ? 'Player character' : 'Enemy / NPC'}
            {combatant.isMe && ' · You'}
          </p>
        </div>
      </header>

      <section className="list-section">
        <div className="section-row">
          <h2 className="section-title">Active effects ({combatant.effects.length})</h2>
          <button type="button" className="btn btn-secondary btn-small" onClick={() => setShowAdd((v) => !v)}>
            {showAdd ? 'Cancel' : '+ Add'}
          </button>
        </div>

        {showAdd && (
          <AddEffectForm
            onAdd={(effect) => {
              onAddEffect(effect)
              setShowAdd(false)
            }}
            createEffect={createEffect}
          />
        )}

        {combatant.effects.length === 0 && !showAdd && (
          <p className="empty-note">No effects yet. Tap + Add when something applies.</p>
        )}

        <ul className="effect-list">
          {combatant.effects.map((effect) => {
            const description = effectDescription(effect)
            return (
              <li key={effect.id} className="effect-card">
                <div className="effect-card-header">
                  <span className="effect-name">{effect.name}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-tiny"
                    onClick={() => onRemoveEffect(effect.id)}
                    aria-label={`Remove ${effect.name}`}
                  >
                    ×
                  </button>
                </div>
                <p className="effect-meta">{formatDuration(effect)}</p>
                {effect.saveType && effect.saveTiming !== 'manual' && (
                  <p className="effect-meta highlight">
                    {effect.saveType} save at {formatTiming(effect.saveTiming).toLowerCase()}
                  </p>
                )}
                {description && <EffectDescription text={description} />}
                {effect.note && <p className="effect-note">{effect.note}</p>}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

interface AddEffectFormProps {
  onAdd: (effect: Effect) => void
  createEffect: CharacterPanelProps['createEffect']
}

function AddEffectForm({ onAdd, createEffect }: AddEffectFormProps) {
  const [customName, setCustomName] = useState('')
  const [description, setDescription] = useState('')
  const [saveType, setSaveType] = useState('')
  const [saveTiming, setSaveTiming] = useState<SaveTiming>('manual')
  const [durationType, setDurationType] = useState<DurationType>('manual')
  const [rounds, setRounds] = useState(3)
  const [note, setNote] = useState('')

  const applyPreset = (preset: (typeof CONDITION_PRESETS)[number]) => {
    setCustomName(preset.name)
    setDescription(preset.description)
    setSaveType(preset.saveType ?? '')
    setSaveTiming(preset.saveTiming)
    setDurationType(preset.durationType)
    setRounds(preset.defaultRounds ?? 3)
  }

  const submit = () => {
    const name = customName.trim()
    if (!name) return
    const presetDescription = findConditionPreset(name)?.description
    onAdd(
      createEffect(
        name,
        description.trim() || presetDescription,
        saveType || undefined,
        saveTiming,
        durationType,
        durationType === 'rounds' ? rounds : undefined,
        note.trim(),
      ),
    )
  }

  return (
    <div className="card add-effect-form">
      <p className="field-label">D&D 2024 conditions</p>
      <div className="preset-grid">
        {CONDITION_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className={`preset-btn ${customName === preset.name ? 'selected' : ''}`}
            onClick={() => applyPreset(preset)}
          >
            {preset.name}
          </button>
        ))}
      </div>

      {description && (
        <div className="preset-preview">
          <p className="field-label">Condition rules</p>
          <div className="preset-preview-body">
            {description.split('\n\n').map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </div>
      )}

      <label className="field-label" htmlFor="effect-name">
        Effect name
      </label>
      <input
        id="effect-name"
        className="text-input"
        value={customName}
        onChange={(e) => {
          const value = e.target.value
          setCustomName(value)
          const preset = findConditionPreset(value)
          setDescription(preset?.description ?? '')
        }}
        placeholder="Or type a custom effect"
      />

      <label className="field-label" htmlFor="effect-note">
        Note (optional)
      </label>
      <input
        id="effect-note"
        className="text-input"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. Exhaustion level 2, source: Goblin poison"
      />

      <p className="field-label">Save / check reminder</p>
      <div className="radio-group">
        <label>
          <input
            type="radio"
            checked={saveTiming === 'manual'}
            onChange={() => setSaveTiming('manual')}
          />
          <span>No — remove manually</span>
        </label>
        <label>
          <input
            type="radio"
            checked={saveTiming !== 'manual'}
            onChange={() => setSaveTiming('end_of_turn')}
          />
          <span>Yes — remind me</span>
        </label>
      </div>

      {saveTiming !== 'manual' && (
        <div className="sub-fields">
          <label className="field-label" htmlFor="save-timing">
            When
          </label>
          <select
            id="save-timing"
            className="select-input"
            value={saveTiming}
            onChange={(e) => setSaveTiming(e.target.value as SaveTiming)}
          >
            <option value="end_of_turn">End of this character&apos;s turn</option>
            <option value="start_of_turn">Start of this character&apos;s turn</option>
            <option value="end_of_round">End of round</option>
          </select>

          <label className="field-label" htmlFor="save-type">
            Save type (label only)
          </label>
          <select
            id="save-type"
            className="select-input"
            value={saveType}
            onChange={(e) => setSaveType(e.target.value)}
          >
            <option value="">—</option>
            {SAVE_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}

      <p className="field-label">Duration</p>
      <div className="radio-group">
        <label>
          <input
            type="radio"
            checked={durationType === 'manual'}
            onChange={() => setDurationType('manual')}
          />
          <span>Until removed</span>
        </label>
        <label>
          <input
            type="radio"
            checked={durationType === 'rounds'}
            onChange={() => setDurationType('rounds')}
          />
          <span>Round countdown</span>
        </label>
      </div>

      {durationType === 'rounds' && (
        <div className="sub-fields">
          <label className="field-label" htmlFor="round-count">
            Rounds
          </label>
          <input
            id="round-count"
            className="text-input"
            type="number"
            min={1}
            max={99}
            value={rounds}
            onChange={(e) => setRounds(Number(e.target.value) || 1)}
          />
        </div>
      )}

      <button type="button" className="btn btn-primary" onClick={submit}>
        Add effect
      </button>
    </div>
  )
}
