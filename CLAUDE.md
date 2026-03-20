# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

dorodango is a React application bootstrapped with Create React App, using TypeScript.

## Commands

- `npm start` — dev server at http://localhost:3000
- `npm test` — run tests (Jest, interactive watch mode)
- `npm test -- --watchAll=false` — run tests once (CI mode)
- `npm test -- --testPathPattern=<pattern>` — run a single test file
- `npm run build` — production build to `build/`

## Tech Stack

- React 19 with TypeScript
- Testing: Jest + React Testing Library
- Linting: ESLint (react-app preset, configured in package.json)
- TypeScript strict mode enabled
