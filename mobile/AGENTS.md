This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run `npm run check` (typecheck) before declaring any task done.

## Design system

Same rules as the desktop (docs/working-conventions.md), in React Native:

- **Primitives first.** `src/components/ui/` holds the app's building blocks: Logo/Wordmark, Text,
  Icon, Button, Badge, Card, Item (rows), Alert, EmptyState, Progress, Input, ChoiceCard, Spinner,
  Picture, Viewfinder, the column-sum cells and boxes (ColumnCell, ColumnBox, ColumnRule), the
  marked-word passage (WordPassage, MarkableWord, WordTypeChip), Avatar, RadioSwatch and RadioRing,
  AvatarTile, ActionCard, Menu, Cover (what a course or program looks like in a list), FavoriteMark and
  FavoriteToggle, AvatarButton (a round picture with its name), Banner,
  SearchInput, FilterChips, TileGrid, SquaredPaper, and the screen frames (Screen,
  ScreenHeader, and SplitScreen for the first start). They're named and varied like the desktop's and shadcn's.
  The UI kit screen (`src/app/ui-kit.tsx`, from Learn's "UI kit" button in development builds)
  shows every one of them; add new ones there.
- **Compose, don't configure.** As in shadcn, a component with several parts exports them
  (`Card`, `CardHeader`, `CardTitle`, …; `Item`, `ItemMedia`, `ItemContent`, `ItemActions`, …) and
  the caller puts together the ones it needs, rather than passing `title`, `icon` or `action` props.
  Each file opens with an example.
- **Visual styling lives only in `ui`.** Colours, borders, radius, shadows and type are set there,
  as variants (`variant`, `size`, `tone` props). Screens and feature components only lay out:
  `flex`, `gap`, padding, margins, sizes. Need a new look? Add a variant to the primitive.
- **Colours come from the brand package** (`@znamo/brand`, shared with the desktop). A colour both
  apps have is in `../packages/brand/src/theme.ts`; one that's different here on purpose is in
  `../packages/brand/src/phone.ts`. Spacing, radius and touch-target sizes are in
  `src/theme/theme.ts`.
- **Variants** come from `createVariants` (`src/theme/create-variants.ts`), the phone's `cva`; styles
  without variants from `createStyles` (`src/theme/create-styles.ts`). Both follow the phone's
  light/dark setting once app.json allows dark.
- **Touch targets are at least 44pt** (`control` in theme.ts); `sm` (36pt) only inside a row or
  card tall enough around it.
- **Text is always a `Text` from `ui`** with a `variant` (title, heading, body, lesson, caption,
  eyebrow). React Native doesn't inherit type from a parent, so a component that holds text (Button,
  Badge, Alert) sets its look with `TextStyleProvider`, and `Text` and `Icon` inside follow it.
- **Fonts** are the desktop's, Inter and Manrope (headings), as one variable file each in
  `assets/fonts/`, loaded by `src/theme/fonts.ts` before the first screen. `fontWeight` picks the weight.
  A native `TextInput` needs `fontFamily` set by hand (`Input` and `ColumnBox` do).
- **Screens keep clear of the status bar and gesture bar** through `Screen`, which takes the
  system's insets (react-native-safe-area-context). Don't pad for them by hand.
- **No words in screens.** Every string goes through i18next (`useTranslation`, `t("mobile.…")`)
  from the shared locale files, `../packages/locales/src/*.json`, under their top-level
  `mobile` key, in every language (`npm run check:i18n` at the repo root). The phone uses only
  `mobile.*` keys, the desktop never does (contract 3 in docs/contracts.md). No plural keys:
  write counts as "Lessons: {{count}}". The language follows the phone's (`src/lib/i18n.ts`).
- **Icons** are Lucide, as on the desktop, through `Icon`. Import each by its own path
  (`lucide-react-native/icons/qr-code`): Metro would bundle the whole set from the package's root.
- Imports use `@/` for `src/` (tsconfig `paths`, which Expo's Metro reads).

`npm run check` (typecheck) is the mobile app's gate.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- This app's routes: `index` is Learn, the one main page, without tabs (SLJ-279: the course to
  continue, then courses and programs in one list; its order and search are `@znamo/course/learn-list`);
  `import` (opened by the Import button on Learn; scans a QR code with expo-camera, or takes a pasted code) and
  `import/[code]` (a tapped `znamo://import/<code>` link, the code filled in, never imported by
  itself), `program/[programId]` (a program's courses, each opened or got from there),
  `course/[courseId]`, `course/[courseId]/[sectionId]/[lessonId]` and
  `course/[courseId]/test/[sectionId]/[testId]` (a lesson's or a section's test) sit on
  the root stack. A new route on it needs a line in `src/app/_layout.tsx`, inside the guard that
  keeps the app closed until there's a profile.
- **The first start** (SLJ-272) is `onboarding/` (name, avatar, role; the answers are kept in
  `src/lib/onboarding.tsx` and saved together at the last step), and ends in Learn, which without a course offers to scan or paste a
  first course. Someone who came by a tapped course link gets that course opened over it. Every screen draws its own header, so the navigators' headers are off.
- **Who's using it**: the avatar on Learn opens a menu (`src/components/profile-menu.tsx`): Edit
  profile (`profile`) and Switch profile. There's no Log out, since Znamo has no accounts (SLJ-280).
  Switching closes the profile, only through `src/lib/switch-profile.ts`, which stops the worker and the downloads first, and the root layout
  shows "Who's learning?" (`profiles`). The next start opens the
  last one (`profiles/last.json`). New profile goes through `onboarding/`. State kept outside React
  for a profile must be dropped there.
- **Data belongs to the profile** (`src/lib/profile.ts`), in
  `profiles/<slug>-<16 characters>/` like the desktop's, with `profile.json` (`@znamo/profile`'s
  format), `avatar.webp` (their own picture, made small by `src/lib/avatar-picture.ts`), `preferences.json` (the role), the courses and the P2P stores. Get a folder from
  `profilePath(name)`, never from the documents folder. What versions before profiles kept there is
  moved in when the profile opens.
- A screen that shows what changes while others are open over it (Learn, a course, a program) reads it with
  `useOnShow` (`src/lib/use-on-show.ts`), not `useFocusEffect` alone: the first screen after the first
  start gets no focus event.
- **Progress and favorites** (`src/lib/progress.ts`) are the desktop's: the same `course-progress.json` in
  the profile's folder, changed only through `@znamo/course/course-progress-store`. A lesson is done
  when it's moved past, a test when its result shows.
- Data comes from `src/lib`: `worker.ts` (the desktop's P2P worker through Bare Kit, started
  in the root layout when a profile opens; Bare Kit pauses it while the app is in the background,
  and the worker closes its connections for that time, `packages/p2p/src/pause.cjs`) and `courses.ts` (imported courses read through @znamo/course's
  shared course reader, over `course-files.ts`, the phone's CourseFiles), `programs.ts` (the same for
  programs, SLJ-273). Downloads go through `downloads.ts`, which outlives the screens and never
  downloads one code twice at once. Tests run through
  `test-run.ts`: @znamo/course picks the questions and checks the answers, as on the desktop;
  `phoneCanShow` lists the question kinds the phone has an input for
  (`src/components/exercises/`), and the rest are left out of a run and counted on its start
  screen.

To try importing without the public network, start Metro with
`EXPO_PUBLIC_ZNAMO_DHT_BOOTSTRAP=<host:port>`, a local DHT the phone can reach (10 nodes: with 3, lookups fail now and then; development builds
only; the desktop's is `ZNAMO_DHT_BOOTSTRAP`).

## Shared packages (SLJ-187)

The phone uses the repo's shared packages **by path**, not as an npm workspace member: mobile/
keeps its own install and lockfile. tsconfig `paths` map `@znamo/brand/*`, `@znamo/course/*`, `@znamo/profile/*`,
`@znamo/locales` and `@znamo/p2p/*` to `../packages/*/src`, and `metro.config.js` watches those folders. Use
them rather than copying desktop logic: course types, reading and ordering, share codes and
links (`@znamo/course/app-links`), a code's look-up (`@znamo/course/found-code`), the worker's
command numbers (`@znamo/p2p/protocol.json`), profile names, `profile.json` and avatars (`@znamo/profile`) and the words (`@znamo/locales`). What the phone
imports from them must stay free of Node, DOM and React and of runtime dependencies; if a
package ever needs one, the phone has to join the workspace properly first.
- Docs: https://docs.expo.dev/router/introduction.md

## Android releases

`npm run build:apk` builds the signed app people can install, on this computer (no EAS account).
The signing key lives outside the repo, and `plugins/with-release-signing.js` puts it in the
generated project: see docs/android-release.md.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
