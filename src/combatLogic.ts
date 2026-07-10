import { createId } from './storage'
import type {
  Combatant,
  CombatState,
  Effect,
  PartyMember,
  Reminder,
  SaveTiming,
} from './types'

function saveReminderMessage(combatant: Combatant, effect: Effect): string {
  return `${combatant.name}: ${effect.saveType} save — remove ${effect.name}?`
}

function createSaveReminder(
  combatant: Combatant,
  effect: Effect,
  round: number,
  reminders: Reminder[],
): Reminder | null {
  if (!effect.saveType || effect.saveTiming === 'manual') return null
  const duplicate = reminders.some(
    (r) =>
      !r.resolved &&
      r.combatantId === combatant.id &&
      r.effectId === effect.id &&
      r.kind === 'save_check',
  )
  if (duplicate) return null
  return {
    id: createId(),
    combatantId: combatant.id,
    effectId: effect.id,
    kind: 'save_check',
    message: saveReminderMessage(combatant, effect),
    round,
    skipped: false,
    resolved: false,
  }
}

function collectSaveReminders(
  combatant: Combatant,
  timing: SaveTiming,
  round: number,
  reminders: Reminder[],
): Reminder[] {
  const added: Reminder[] = []
  for (const effect of combatant.effects) {
    if (effect.saveTiming !== timing || !effect.saveType) continue
    const reminder = createSaveReminder(combatant, effect, round, [...reminders, ...added])
    if (reminder) added.push(reminder)
  }
  return added
}

function tickDurationsForCombatant(combatants: Combatant[], combatantId: string): Combatant[] {
  return combatants.map((c) => {
    if (c.id !== combatantId) return c
    const effects = c.effects
      .map((effect) => {
        if (effect.durationType !== 'rounds' || effect.roundsRemaining === undefined) {
          return effect
        }
        return { ...effect, roundsRemaining: effect.roundsRemaining - 1 }
      })
      .filter((effect) => {
        if (effect.durationType !== 'rounds') return true
        return (effect.roundsRemaining ?? 0) > 0
      })
    return { ...c, effects }
  })
}

function expiredDurationReminders(
  before: Combatant[],
  after: Combatant[],
  round: number,
  reminders: Reminder[],
): Reminder[] {
  const added: Reminder[] = []
  for (const prev of before) {
    const next = after.find((c) => c.id === prev.id)
    if (!next) continue
    for (const effect of prev.effects) {
      if (effect.durationType !== 'rounds') continue
      const stillActive = next.effects.some((e) => e.id === effect.id)
      if (!stillActive) {
        const duplicate = reminders.some(
          (r) =>
            !r.resolved &&
            r.effectId === effect.id &&
            r.kind === 'duration_expired',
        )
        if (!duplicate) {
          added.push({
            id: createId(),
            combatantId: prev.id,
            effectId: effect.id,
            kind: 'duration_expired',
            message: `${prev.name}: ${effect.name} expired`,
            round,
            skipped: false,
            resolved: false,
          })
        }
      }
    }
  }
  return added
}

export function startCombat(party: PartyMember[]): CombatState {
  return {
    combatants: party.map((member) => ({
      id: member.id,
      name: member.name,
      type: 'pc' as const,
      isMe: member.isMe,
      effects: [],
    })),
    turnIndex: 0,
    round: 1,
    reminders: [],
  }
}

export function advanceTurn(state: CombatState): CombatState {
  const current = state.combatants[state.turnIndex]
  let reminders = [...state.reminders]
  let combatants = [...state.combatants]

  reminders.push(...collectSaveReminders(current, 'end_of_turn', state.round, reminders))

  let nextIndex = state.turnIndex + 1
  let round = state.round

  if (nextIndex >= state.combatants.length) {
    nextIndex = 0
    round += 1
    for (const combatant of combatants) {
      reminders.push(
        ...collectSaveReminders(combatant, 'end_of_round', round, reminders),
      )
    }
  }

  const nextCombatant = combatants[nextIndex]
  reminders.push(
    ...collectSaveReminders(nextCombatant, 'start_of_turn', round, reminders),
  )

  const beforeTick = combatants
  combatants = tickDurationsForCombatant(combatants, nextCombatant.id)
  reminders.push(
    ...expiredDurationReminders(beforeTick, combatants, round, reminders),
  )

  return { ...state, combatants, turnIndex: nextIndex, round, reminders }
}

export function retreatTurn(state: CombatState): CombatState {
  if (state.turnIndex === 0 && state.round === 1) return state
  let nextIndex = state.turnIndex - 1
  let round = state.round
  if (nextIndex < 0) {
    nextIndex = state.combatants.length - 1
    round -= 1
  }
  return { ...state, turnIndex: nextIndex, round }
}

export function moveCombatant(
  state: CombatState,
  combatantId: string,
  direction: 'up' | 'down',
): CombatState {
  const index = state.combatants.findIndex((c) => c.id === combatantId)
  if (index === -1) return state
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= state.combatants.length) return state
  const combatants = [...state.combatants]
  ;[combatants[index], combatants[target]] = [combatants[target], combatants[index]]
  const turnIndex =
    state.turnIndex === index
      ? target
      : state.turnIndex === target
        ? index
        : state.turnIndex
  return { ...state, combatants, turnIndex }
}

export function addEnemy(state: CombatState, name: string): CombatState {
  return {
    ...state,
    combatants: [
      ...state.combatants,
      { id: createId(), name, type: 'npc', effects: [] },
    ],
  }
}

export function removeCombatant(state: CombatState, combatantId: string): CombatState {
  const index = state.combatants.findIndex((c) => c.id === combatantId)
  if (index === -1) return state
  const combatants = state.combatants.filter((c) => c.id !== combatantId)
  if (combatants.length === 0) {
    return { ...state, combatants, turnIndex: 0, reminders: [] }
  }
  let turnIndex = state.turnIndex
  if (index < turnIndex) turnIndex -= 1
  else if (turnIndex >= combatants.length) turnIndex = combatants.length - 1
  const reminders = state.reminders.filter((r) => r.combatantId !== combatantId)
  return { ...state, combatants, turnIndex, reminders }
}

export function addEffect(
  state: CombatState,
  combatantId: string,
  effect: Effect,
): CombatState {
  return {
    ...state,
    combatants: state.combatants.map((c) =>
      c.id === combatantId ? { ...c, effects: [...c.effects, effect] } : c,
    ),
  }
}

export function removeEffect(
  state: CombatState,
  combatantId: string,
  effectId: string,
): CombatState {
  const reminders = state.reminders.map((r) =>
    r.effectId === effectId && !r.resolved ? { ...r, resolved: true } : r,
  )
  return {
    ...state,
    reminders,
    combatants: state.combatants.map((c) =>
      c.id === combatantId
        ? { ...c, effects: c.effects.filter((e) => e.id !== effectId) }
        : c,
    ),
  }
}

export function resolveReminderKeepEffect(
  state: CombatState,
  reminderId: string,
): CombatState {
  return {
    ...state,
    reminders: state.reminders.map((r) =>
      r.id === reminderId ? { ...r, resolved: true } : r,
    ),
  }
}

export function resolveReminderRemoveEffect(
  state: CombatState,
  reminderId: string,
): CombatState {
  const reminder = state.reminders.find((r) => r.id === reminderId)
  if (!reminder) return state
  let next = resolveReminderKeepEffect(state, reminderId)
  next = removeEffect(next, reminder.combatantId, reminder.effectId)
  return next
}

export function skipReminder(state: CombatState, reminderId: string): CombatState {
  return {
    ...state,
    reminders: state.reminders.map((r) =>
      r.id === reminderId ? { ...r, skipped: true } : r,
    ),
  }
}

export function dismissReminder(state: CombatState, reminderId: string): CombatState {
  return {
    ...state,
    reminders: state.reminders.map((r) =>
      r.id === reminderId ? { ...r, resolved: true } : r,
    ),
  }
}

export function activeReminders(reminders: Reminder[]): Reminder[] {
  return reminders.filter((r) => !r.resolved)
}
