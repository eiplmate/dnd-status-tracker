export type SaveTiming = 'end_of_turn' | 'start_of_turn' | 'end_of_round' | 'manual'
export type DurationType = 'manual' | 'rounds'

export interface Effect {
  id: string
  name: string
  description?: string
  saveType?: string
  saveTiming: SaveTiming
  durationType: DurationType
  roundsRemaining?: number
  note?: string
}

export interface PartyMember {
  id: string
  name: string
  isMe?: boolean
}

export interface Combatant {
  id: string
  name: string
  type: 'pc' | 'npc'
  isMe?: boolean
  effects: Effect[]
}

export interface Reminder {
  id: string
  combatantId: string
  effectId: string
  kind: 'save_check' | 'duration_expired'
  message: string
  round: number
  skipped: boolean
  resolved: boolean
}

export interface CombatState {
  combatants: Combatant[]
  turnIndex: number
  round: number
  reminders: Reminder[]
}

export interface AppData {
  party: PartyMember[]
  combat: CombatState | null
}

export type View = 'party' | 'combat-setup' | 'combat' | 'character'

export interface EffectPreset {
  name: string
  description: string
  saveType?: string
  saveTiming: SaveTiming
  durationType: DurationType
  defaultRounds?: number
}
