import { useState } from 'react'
import { createId } from '../storage'
import type { PartyMember } from '../types'

interface PartySetupProps {
  party: PartyMember[]
  onSave: (party: PartyMember[]) => void
  onContinue: () => void
}

export function PartySetup({ party, onSave, onContinue }: PartySetupProps) {
  const [name, setName] = useState('')
  const [isMe, setIsMe] = useState(false)

  const addMember = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const member: PartyMember = { id: createId(), name: trimmed, isMe: isMe || undefined }
    const next = isMe
      ? [...party.map((p) => ({ ...p, isMe: false })), member]
      : [...party, member]
    onSave(next)
    setName('')
    setIsMe(false)
  }

  const removeMember = (id: string) => {
    onSave(party.filter((p) => p.id !== id))
  }

  const toggleMe = (id: string) => {
    onSave(
      party.map((p) => ({
        ...p,
        isMe: p.id === id ? !p.isMe : false,
      })),
    )
  }

  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Your Party</h1>
        <p className="subtitle">Set up your fixed PCs once. They load every combat.</p>
      </header>

      <section className="card">
        <label className="field-label" htmlFor="pc-name">
          Add PC
        </label>
        <input
          id="pc-name"
          className="text-input"
          placeholder="Character name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addMember()}
        />
        <label className="checkbox-row">
          <input type="checkbox" checked={isMe} onChange={(e) => setIsMe(e.target.checked)} />
          <span>This is me</span>
        </label>
        <button type="button" className="btn btn-primary" onClick={addMember}>
          Add to party
        </button>
      </section>

      <section className="list-section">
        <h2 className="section-title">Party members ({party.length})</h2>
        {party.length === 0 && (
          <p className="empty-note">Add your party PCs to get started.</p>
        )}
        <ul className="party-list">
          {party.map((member) => (
            <li key={member.id} className="party-item">
              <div>
                <span className="party-name">{member.name}</span>
                {member.isMe && <span className="badge badge-me">You</span>}
              </div>
              <div className="party-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  onClick={() => toggleMe(member.id)}
                >
                  {member.isMe ? 'Unmark' : 'Mark as me'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => removeMember(member.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="screen-footer">
        <button
          type="button"
          className="btn btn-primary btn-large"
          disabled={party.length === 0}
          onClick={onContinue}
        >
          Continue
        </button>
      </footer>
    </div>
  )
}
