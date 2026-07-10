import type { PartyMember } from '../types'

interface CombatSetupProps {
  party: PartyMember[]
  onStart: () => void
  onEditParty: () => void
}

export function CombatSetup({ party, onStart, onEditParty }: CombatSetupProps) {
  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Start Combat</h1>
        <p className="subtitle">
          Your party joins with empty effects. Add enemies once initiative begins.
        </p>
      </header>

      <section className="card">
        <h2 className="section-title">Joining this fight</h2>
        <ul className="chip-list">
          {party.map((member) => (
            <li key={member.id} className="chip chip-pc">
              {member.name}
              {member.isMe && <span className="chip-tag">you</span>}
            </li>
          ))}
        </ul>
      </section>

      <section className="card hint-card">
        <h2 className="section-title">Quick tips</h2>
        <ul className="hint-list">
          <li>Set initiative order on the next screen — no rolling needed.</li>
          <li>Tap <strong>+ Enemy</strong> anytime a new foe appears.</li>
          <li>Tap a character to add or remove status effects.</li>
          <li>Reminders appear when saves are due — you can skip them.</li>
        </ul>
      </section>

      <footer className="screen-footer">
        <button type="button" className="btn btn-primary btn-large" onClick={onStart}>
          Begin combat
        </button>
        <button type="button" className="btn btn-ghost" onClick={onEditParty}>
          Edit party
        </button>
      </footer>
    </div>
  )
}
