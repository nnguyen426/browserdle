# Browserdle

**The daily game of daily games.**

Browserdle is a browser extension that allows users to discover and play new daily browser games. Every day, four games are selected from a library of over 200 games. Complete any three to maintain a daily streak.

![Browserdle extension popup](screenshots/browserdle.png)

## Features

- Four daily games selected from a curated library of over 240 games.
- Complete any three games to maintain a daily streak.
- Streak tracking
- Resets at local midnight.
- Persistent local progress tracking.
- Share daily progress with friends.
- No account or backend server required.

## Technologies

- React
- TypeScript
- Vite
- CSS
- WebExtensions API
- webextension-polyfill
- ESLint

### Prerequisites

- Node.js 22.20.0 or later within the supported Node.js versions
- npm

### Installation

```bash
npm ci
```

### Start the development server

```bash
npm run dev
```

### Create a production build

```bash
npm run build
```

The production build is generated in the `dist/` directory.

### Load the extension in Chrome

1. Navigate to `chrome://extensions`.
2. Enable Developer mode.
3. Select Load unpacked.
4. Select the `dist/` directory.

### Load the extension in Firefox

1. Navigate to `about:debugging#/runtime/this-firefox`.
2. Select Load Temporary Add-on.
3. Select `manifest.json` inside the `dist/` directory.

### Code linting

```bash
npm run lint
```

### Game library verification

```bash
npm run verify:games
```

The verification script checks the game library for invalid entries, duplicates, malformed URLs, HTTP errors, and redirects.

Offline structural validation can be performed using:

```bash
npm run verify:games -- --offline
```

## License

Browserdle is released under The Unlicense. You are free to use, modify, and distribute the project's original code for any purpose.

Third-party dependencies remain subject to their respective licenses.

## Privacy

Browserdle stores game completion history and streak information locally in the user's browser. It does not require an account, collect analytics, or transmit user progress to an external server.

Browserdle links to independently operated websites, which are subject to their respective privacy policies.

## AI-Assisted Development

Browserdle was developed with assistance from generative AI tools.

## Acknowledgements

The game library was initially compiled using the Awesome Daily Minigames project and expanded through additional research.

All featured games belong to their respective creators. Browserdle is an independent project and is not affiliated with the developers of the featured games.
