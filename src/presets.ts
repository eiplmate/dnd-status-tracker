import type { EffectPreset } from './types'

/** Official D&D 2024 conditions from the Rules Glossary (PHB 2024 / BR 2024). */
export const CONDITION_PRESETS: EffectPreset[] = [
  {
    name: 'Blinded',
    description:
      "Can't See. You can't see and automatically fail any ability check that requires sight.\n\nAttacks Affected. Attack rolls against you have Advantage, and your attack rolls have Disadvantage.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Charmed',
    description:
      "Can't Harm the Charmer. You can't attack the charmer or target the charmer with damaging abilities or magical effects.\n\nSocial Advantage. The charmer has Advantage on any ability check to interact with you socially.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Deafened',
    description:
      "Can't Hear. You can't hear and automatically fail any ability check that requires hearing.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Exhaustion',
    description:
      'Exhaustion Levels. This condition is cumulative. Each time you receive it, you gain 1 Exhaustion level. You die if your Exhaustion level is 6.\n\nD20 Tests Affected. When you make a D20 Test, the roll is reduced by 2 times your Exhaustion level.\n\nSpeed Reduced. Your Speed is reduced by a number of feet equal to 5 times your Exhaustion level.\n\nRemoving Exhaustion Levels. Finishing a Long Rest removes 1 of your Exhaustion levels. When your Exhaustion level reaches 0, the condition ends.',
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Frightened',
    description:
      "Ability Checks and Attacks Affected. You have Disadvantage on ability checks and attack rolls while the source of fear is within line of sight.\n\nCan't Approach. You can't willingly move closer to the source of fear.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Grappled',
    description:
      "Speed 0. Your Speed is 0 and can't increase.\n\nAttacks Affected. You have Disadvantage on attack rolls against any target other than the grappler.\n\nMovable. The grappler can drag or carry you when it moves, but every foot of movement costs it 1 extra foot unless you are Tiny or two or more sizes smaller than it.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Incapacitated',
    description:
      "Inactive. You can't take any action, Bonus Action, or Reaction.\n\nNo Concentration. Your Concentration is broken.\n\nSpeechless. You can't speak.\n\nSurprised. If you're Incapacitated when you roll Initiative, you have Disadvantage on the roll.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Invisible',
    description:
      "Surprise. If you're Invisible when you roll Initiative, you have Advantage on the roll.\n\nConcealed. You aren't affected by any effect that requires its target to be seen unless the effect's creator can somehow see you. Any equipment you are wearing or carrying is also concealed.\n\nAttacks Affected. Attack rolls against you have Disadvantage, and your attack rolls have Advantage. If a creature can somehow see you, you don't gain this benefit against that creature.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Paralyzed',
    description:
      "Incapacitated. You have the Incapacitated condition.\n\nSpeed 0. Your Speed is 0 and can't increase.\n\nSaving Throws Affected. You automatically fail Strength and Dexterity saving throws.\n\nAttacks Affected. Attack rolls against you have Advantage.\n\nAutomatic Critical Hits. Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Petrified',
    description:
      "Turned to Inanimate Substance. You are transformed, along with any nonmagical objects you are wearing and carrying, into a solid inanimate substance (usually stone). Your weight increases by a factor of ten, and you cease aging.\n\nIncapacitated. You have the Incapacitated condition.\n\nSpeed 0. Your Speed is 0 and can't increase.\n\nAttacks Affected. Attack rolls against you have Advantage.\n\nSaving Throws Affected. You automatically fail Strength and Dexterity saving throws.\n\nResist Damage. You have Resistance to all damage.\n\nPoison Immunity. You have Immunity to the Poisoned condition.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Poisoned',
    description:
      'Ability Checks and Attacks Affected. You have Disadvantage on attack rolls and ability checks.',
    saveType: 'CON',
    saveTiming: 'end_of_turn',
    durationType: 'manual',
  },
  {
    name: 'Prone',
    description:
      "Restricted Movement. Your only movement options are to crawl or to spend an amount of movement equal to half your Speed (round down) to right yourself and thereby end the condition. If your Speed is 0, you can't right yourself.\n\nAttacks Affected. You have Disadvantage on attack rolls. An attack roll against you has Advantage if the attacker is within 5 feet of you. Otherwise, that attack roll has Disadvantage.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Restrained',
    description:
      "Speed 0. Your Speed is 0 and can't increase.\n\nAttacks Affected. Attack rolls against you have Advantage, and your attack rolls have Disadvantage.\n\nSaving Throws Affected. You have Disadvantage on Dexterity saving throws.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Stunned',
    description:
      'Incapacitated. You have the Incapacitated condition.\n\nSaving Throws Affected. You automatically fail Strength and Dexterity saving throws.\n\nAttacks Affected. Attack rolls against you have Advantage.',
    saveTiming: 'manual',
    durationType: 'manual',
  },
  {
    name: 'Unconscious',
    description:
      "Inert. You have the Incapacitated and Prone conditions, and you drop whatever you're holding. When this condition ends, you remain Prone.\n\nSpeed 0. Your Speed is 0 and can't increase.\n\nAttacks Affected. Attack rolls against you have Advantage.\n\nSaving Throws Affected. You automatically fail Strength and Dexterity saving throws.\n\nAutomatic Critical Hits. Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.\n\nUnaware. You're unaware of your surroundings.",
    saveTiming: 'manual',
    durationType: 'manual',
  },
]

/** @deprecated Use CONDITION_PRESETS */
export const EFFECT_PRESETS = CONDITION_PRESETS

export const SAVE_TYPES = ['CON', 'DEX', 'INT', 'WIS', 'CHA', 'STR'] as const

export function findConditionPreset(name: string): EffectPreset | undefined {
  return CONDITION_PRESETS.find(
    (preset) => preset.name.toLowerCase() === name.trim().toLowerCase(),
  )
}
