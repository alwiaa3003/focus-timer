# Focus Timer

A small pomodoro timer for Windows with a bunny that types, snacks and naps along with you.
Built with Tauri v2, React, Vite and TypeScript.

<p align="center">
  <img src="docs/focus.png" width="30%" alt="Focus session: the bunny types on a tiny laptop">
  <img src="docs/short-break.png" width="30%" alt="Short break: the bunny eats a carrot">
  <img src="docs/long-break.png" width="30%" alt="Long break: the bunny naps">
</p>
<p align="center">
  <img src="docs/calendar.png" width="30%" alt="Calendar with focus days joined into a streak">
  <img src="docs/focus-dark.png" width="30%" alt="Focus session in dark mode">
</p>

## Download

**[Download Focus Timer for Windows](https://github.com/alwiaa3003/focus-timer/releases/latest)**

Pick the `setup.exe` file under **Assets** and run it. The installer isn't code-signed, so Windows may
show a SmartScreen warning. Choose **More info**, then **Run anyway**.

The rest of this page is for building the app yourself.

## What you need

- [Node.js](https://nodejs.org) 22.12 or newer
- [Rust](https://rustup.rs) (stable, MSVC toolchain)
- Visual Studio Build Tools with the "Desktop development with C++" workload
- WebView2 Runtime (already part of Windows 11)

## Run

```powershell
npm install
npm run tauri dev
```

The first run compiles all Rust dependencies, so it is much slower than later ones.

## Test

```powershell
npm test
```

If Vitest stops with `Cannot read properties of undefined (reading 'config')`, the terminal is in
`c:\...` with a lowercase drive letter. Run `cd C:\...` with a capital C and try again.

## Build the installers

```powershell
npm run tauri build
```

The installers are written to:

- `src-tauri\target\release\bundle\nsis\` (`.exe`)
- `src-tauri\target\release\bundle\msi\` (`.msi`)

## Make a release

```powershell
npm run release
```

This runs the tests, builds the setup `.exe` and saves it in the `release` folder. A normal build
leaves folder paths from your PC, including your Windows username, inside the app. This one replaces
them and stops if any are left. Build files go to `%USERPROFILE%\.cargo-target\focus-timer` unless
`CARGO_TARGET_DIR` is set.

Before a new release, raise the version in `package.json`, `src-tauri\tauri.conf.json` and
`src-tauri\Cargo.toml`. To publish it with the [GitHub CLI](https://cli.github.com):

```powershell
gh release create v1.2.3 release/Focus-Timer_1.2.3_x64-setup.exe --generate-notes
```

## How it behaves

- **Space** starts and pauses. In settings and the calendar, **Esc** goes back.
- Closing the window hides it to the tray. Use **Quit** in the tray menu to exit.
- Opening the app while it is already running brings back the same window.
- Skipping a focus session leads to a short break and does not count as a finished session.
- Changed lengths apply right away when the timer is idle, otherwise from the next session.
- The calendar marks every day with at least one finished focus session and joins days in a row
  into a streak. A streak ends only after a full day without one.
- Settings and the calendar's history are kept in `%APPDATA%\com.focustimer.desktop\settings.json`.

## Code layout

- `src/state/timer.ts`: pure timer logic, tested in `timer.test.ts`
- `src/state/history.ts`: pure calendar and streak logic, tested in `history.test.ts`
- `src/state/`: settings, saving, and the `useTimer` hook that connects the logic to the app
- `src/components/`: the interface, including the SVG bunny
- `src/theme.css`: colors for each state in light and dark mode
- `src-tauri/src/lib.rs`: tray icon, hide-to-tray, and the once-a-second tick
