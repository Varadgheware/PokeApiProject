# HyperDex - Pokedex Lite

HyperDex is a polished and responsive Pokedex Lite web app built for the frontend developer assignment. It uses the public PokeAPI to list Pokemon, search by name, filter by type, paginate results, save favorites, and show a detailed Pokemon profile.

The goal of this project was not only to complete the required features, but to present them with a more creative and modern interface: animated cards, a command-palette search, glowing type filters, a cinematic favorites vault, a WebGL particle hero, and a detailed holographic-style Pokemon HUD.

## Live Demo / Local Preview

Run the app locally and open the URL printed by Vite, usually:

```text
http://localhost:5173
```

If that port is busy, Vite may use another port such as `5174`.

## Installation

Make sure Node.js and npm are installed.

```bash
npm install
```

## Run the App

Start the development server:

```bash
npm run dev
```

Then open the local URL shown in the terminal.

## Production Build

Create an optimized production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Linting

Run ESLint:

```bash
npm run lint
```

## Main Features

- Fetches Pokemon data from PokeAPI
- Displays Pokemon in a responsive card grid
- Shows loading, empty, and error states
- Supports fuzzy search by Pokemon name
- Supports multi-select filtering by Pokemon type
- Uses pagination and infinite loading
- Allows users to favorite Pokemon
- Persists favorites in localStorage after refresh
- Shows a detailed Pokemon view with stats, abilities, types, cry audio, and evolution chain
- Works across mobile, tablet, and desktop screens

## Extra UI Features

- WebGL particle hero built with React Three Fiber
- Command-palette style search inspired by modern tools like Linear and Vercel
- Animated type orbs instead of a basic dropdown
- 3D tilt Pokemon cards with holographic hover effects
- Framer Motion transitions for grid cards, views, and detail panels
- GSAP-powered pulse animations on type filters
- Favorites shown in a cinematic Swiper carousel called the Vault
- Radar chart for Pokemon base stats
- Type damage intake matrix for quick battle insight
- Pokemon cry player with a canvas waveform visualizer
- Dynamic background color based on the active Pokemon type

## Technologies Used

### React

React is used for building the UI as reusable components. It keeps the project organized and makes features like cards, filters, modals, and the vault easier to maintain.

### Vite

Vite is used as the build tool because it is fast, simple, and ideal for a modern React assignment. It gives quick development reloads and a clean production build.

### PokeAPI

PokeAPI provides all Pokemon data used in the app, including names, sprites, stats, abilities, types, cries, species data, and evolution chains.

### TanStack Query

TanStack Query handles API fetching, caching, loading states, errors, and infinite loading. This avoids manually managing too much async state and makes the data layer more reliable.

### localStorage

localStorage is used for two purposes:

- Saving favorite Pokemon permanently in the browser
- Caching API responses to respect PokeAPI's fair-use recommendation

### Fuse.js

Fuse.js powers fuzzy search. This means users do not need to type the exact Pokemon name perfectly; close matches can still appear.

### Framer Motion

Framer Motion is used for smooth UI transitions, card entrance animations, view changes, and detail panel animations. It helps the app feel more premium and less static.

### GSAP

GSAP is used for punchy micro-interactions, especially the type orb pulse animation. It is great for precise animation control.

### React Three Fiber and Drei

React Three Fiber brings Three.js into React. It is used for the animated WebGL particle background and the 3D-style Pokemon detail stage.

### React Parallax Tilt

React Parallax Tilt gives each Pokemon card a 3D cursor-following tilt effect, making the grid feel more interactive.

### Recharts

Recharts is used to display Pokemon stats as an animated radar chart. This makes the stat section easier to understand visually.

### Swiper

Swiper is used for the favorites carousel in the Vault screen. The coverflow effect makes saved Pokemon feel like a selected team rather than a plain list.

### Lucide React

Lucide React provides clean icons for actions like search, favorites, close, audio, and vault navigation.

## Project Structure

```text
src/
  components/
    CommandPalette.jsx
    DetailView.jsx
    HeroParticles.jsx
    PokeballSpinner.jsx
    PokemonCard.jsx
    PokemonGrid.jsx
    TypeOrbs.jsx
    Vault.jsx
  hooks/
    useLocalStorage.js
    usePokemonBrowser.js
  lib/
    constants.js
    pokeApi.js
  App.jsx
  main.jsx
  styles.css
```

## Challenges Faced and Solutions


### 1. Keeping the UI advanced but still usable

It is easy for animations to become distracting. The app uses advanced effects, but keeps the core actions simple: search, filter, favorite, inspect, and paginate. The visual polish supports the user experience instead of replacing it.

### 2. Dependency security

An audit warning appeared for an older Swiper version. The dependency was upgraded to the patched major version, and `npm audit --omit=dev` now reports zero vulnerabilities.



## Notes

The production build may warn that the JavaScript bundle is large. This is expected because the project intentionally uses advanced visual libraries such as React Three Fiber, Framer Motion, Swiper, and Recharts. A future improvement would be lazy-loading the detail view and vault to reduce the initial bundle size.
