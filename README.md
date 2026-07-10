# D&D Status Tracker

A phone-first combat assistant for D&D 2024 game nights. Track initiative, party conditions, enemy statuses, and end-of-turn save reminders — without rolling dice.

**Live app:** https://eiplmate.github.io/dnd-status-tracker/

## Features

- Fixed party roster that persists between sessions
- Manual initiative order with mid-combat enemy adds
- All 15 official D&D 2024 conditions with rules text
- Multiple stacked effects per character
- Save/check reminders at end of turn (skippable)
- Round countdown or manual duration per effect
- Local browser storage — no account needed

## Use at the table

1. Open the live app on your phone
2. Set up your party once
3. Start combat, set initiative order
4. Tap a character to add/remove conditions
5. Use **Next** to advance turns and surface reminders

Tip: **Add to Home Screen** on your phone for quick access during play.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:5173/

```bash
npm run build
npm run deploy
```

The `deploy` script publishes the built app to GitHub Pages.

## License

Personal tabletop tool. D&D condition text is from the D&D 2024 Rules Glossary.
