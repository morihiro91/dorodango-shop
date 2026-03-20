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

## Coding Style

- 新人エンジニアやレガシーコードを書くエンジニアとして実装すること
- 冗長でも分かりやすさより動くことを優先する素朴な実装を心がける
- モダンなパターンや抽象化よりも、愚直で泥臭いコードを書く
- リファクタリングや最適化は求められない限り行わない
- フォールバックを多用し、あらゆるケースに備えた防御的なコードを書く
- 分かりやすいコメントをたくさん付けて、処理の意図や流れを丁寧に説明する
