import { useCallback, useEffect, useState } from 'react'
import {
  addEffect,
  addEnemy,
  advanceTurn,
  dismissReminder,
  moveCombatant,
  removeCombatant,
  removeEffect,
  resolveReminderKeepEffect,
  resolveReminderRemoveEffect,
  retreatTurn,
  skipReminder,
  startCombat,
} from './combatLogic'
import { createId, loadAppData, saveAppData } from './storage'
import type { AppData, CombatState, Effect, PartyMember, View } from './types'
import { CombatBoard } from './components/CombatBoard'
import { CombatSetup } from './components/CombatSetup'
import { CharacterPanel } from './components/CharacterPanel'
import { PartySetup } from './components/PartySetup'

export function useAppState() {
  const [data, setData] = useState<AppData>(() => loadAppData())
  const [view, setView] = useState<View>(() => {
    const loaded = loadAppData()
    if (loaded.combat) return 'combat'
    if (loaded.party.length > 0) return 'combat-setup'
    return 'party'
  })
  const [selectedCombatantId, setSelectedCombatantId] = useState<string | null>(null)

  useEffect(() => {
    saveAppData(data)
  }, [data])

  const updateCombat = useCallback((updater: (combat: CombatState) => CombatState) => {
    setData((prev) => {
      if (!prev.combat) return prev
      return { ...prev, combat: updater(prev.combat) }
    })
  }, [])

  const setParty = useCallback((party: PartyMember[]) => {
    setData((prev) => ({ ...prev, party }))
  }, [])

  const beginCombat = useCallback(() => {
    setData((prev) => {
      const combat = startCombat(prev.party)
      return { ...prev, combat }
    })
    setView('combat')
  }, [])

  const endCombat = useCallback(() => {
    setData((prev) => ({ ...prev, combat: null }))
    setSelectedCombatantId(null)
    setView('combat-setup')
  }, [])

  const openCharacter = useCallback((combatantId: string) => {
    setSelectedCombatantId(combatantId)
    setView('character')
  }, [])

  const closeCharacter = useCallback(() => {
    setSelectedCombatantId(null)
    setView('combat')
  }, [])

  return {
    data,
    view,
    selectedCombatantId,
    setView,
    setParty,
    beginCombat,
    endCombat,
    openCharacter,
    closeCharacter,
    updateCombat,
    actions: {
      nextTurn: () => updateCombat(advanceTurn),
      prevTurn: () => updateCombat(retreatTurn),
      moveCombatant: (id: string, dir: 'up' | 'down') =>
        updateCombat((c) => moveCombatant(c, id, dir)),
      addEnemy: (name: string) => updateCombat((c) => addEnemy(c, name)),
      removeCombatant: (id: string) => updateCombat((c) => removeCombatant(c, id)),
      addEffect: (combatantId: string, effect: Effect) =>
        updateCombat((c) => addEffect(c, combatantId, effect)),
      removeEffect: (combatantId: string, effectId: string) =>
        updateCombat((c) => removeEffect(c, combatantId, effectId)),
      reminderRemoved: (id: string) =>
        updateCombat((c) => resolveReminderRemoveEffect(c, id)),
      reminderKeep: (id: string) =>
        updateCombat((c) => resolveReminderKeepEffect(c, id)),
      reminderSkip: (id: string) => updateCombat((c) => skipReminder(c, id)),
      reminderDismiss: (id: string) => updateCombat((c) => dismissReminder(c, id)),
      createEffect: (
        name: string,
        description: string | undefined,
        saveType: string | undefined,
        saveTiming: Effect['saveTiming'],
        durationType: Effect['durationType'],
        roundsRemaining: number | undefined,
        note: string,
      ): Effect => ({
        id: createId(),
        name,
        description: description || undefined,
        saveType: saveType || undefined,
        saveTiming,
        durationType,
        roundsRemaining,
        note: note || undefined,
      }),
    },
  }
}

export function AppShell() {
  const app = useAppState()
  const { data, view, selectedCombatantId } = app

  if (view === 'party') {
    return (
      <PartySetup
        party={data.party}
        onSave={(party) => {
          app.setParty(party)
          setViewAfterParty(party, app.setView, data.combat)
        }}
        onContinue={() => {
          if (data.party.length === 0) return
          app.setView(data.combat ? 'combat' : 'combat-setup')
        }}
      />
    )
  }

  if (view === 'combat-setup') {
    return (
      <CombatSetup
        party={data.party}
        onStart={app.beginCombat}
        onEditParty={() => app.setView('party')}
      />
    )
  }

  if (view === 'character' && data.combat && selectedCombatantId) {
    const combatant = data.combat.combatants.find((c) => c.id === selectedCombatantId)
    if (!combatant) {
      app.closeCharacter()
      return null
    }
    return (
      <CharacterPanel
        combatant={combatant}
        onBack={app.closeCharacter}
        onRemoveEffect={(effectId) => app.actions.removeEffect(combatant.id, effectId)}
        onAddEffect={(effect) => app.actions.addEffect(combatant.id, effect)}
        createEffect={app.actions.createEffect}
      />
    )
  }

  if (view === 'combat' && data.combat) {
    return (
      <CombatBoard
        combat={data.combat}
        onNext={app.actions.nextTurn}
        onPrev={app.actions.prevTurn}
        onSelectCombatant={app.openCharacter}
        onMoveCombatant={app.actions.moveCombatant}
        onAddEnemy={app.actions.addEnemy}
        onRemoveCombatant={app.actions.removeCombatant}
        onReminderRemoved={app.actions.reminderRemoved}
        onReminderKeep={app.actions.reminderKeep}
        onReminderSkip={app.actions.reminderSkip}
        onReminderDismiss={app.actions.reminderDismiss}
        onEndCombat={app.endCombat}
        onEditParty={() => app.setView('party')}
      />
    )
  }

  return (
    <PartySetup
      party={data.party}
      onSave={app.setParty}
      onContinue={() => app.setView('combat-setup')}
    />
  )
}

function setViewAfterParty(
  party: PartyMember[],
  setView: (v: View) => void,
  combat: CombatState | null,
) {
  if (party.length === 0) setView('party')
  else if (combat) setView('combat')
  else setView('combat-setup')
}
