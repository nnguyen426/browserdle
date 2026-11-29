# Browserdle

**The daily game of daily games.**

Browserdle is a browser extension that allows users to discover and play new daily browser games. Every day, four games are selected from a library of over 200 games. Complete any three to maintain a daily streak.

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
npm install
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

## Privacy

Browserdle stores game completion history and streak information locally in the user's browser. It does not require an account, collect analytics, or transmit user progress to an external server.

Browserdle links to independently operated websites, which are subject to their respective privacy policies.

## AI-Assisted Development

Browserdle was developed with extensive assistance from generative AI tools for implementation, interface design, artwork, research, and troubleshooting.

Project requirements, design decisions, feature selection, integration, and manual testing were directed by the developer.

## Acknowledgements

The game library was initially compiled using the Awesome Daily Minigames project and expanded through additional research.

All featured games belong to their respective creators. Browserdle is an independent project and is not affiliated with the developers of the featured games.