# Changelog

## License change — 2026-12-17

- New versions are licensed under the Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International License (CC BY-NC-ND 4.0; SPDX: `CC-BY-NC-ND-4.0`): sharing unmodified copies for non-commercial purposes with attribution is allowed; commercial use and sharing of modified versions are not permitted without separate permission.
- `package.json` now declares the SPDX identifier `CC-BY-NC-ND-4.0`, and the README license section, the full `LICENSE` text and the marketplace entry description have been updated.
- Earlier snapshots remain available under the licenses under which they were published.

## 1.0.0 — 2026-11-30

- Initial public release.
- Native power assertions for macOS (`caffeinate`), Windows (`SetThreadExecutionState`) and Linux (`systemd-inhibit`), held only while the switch is on and at least one session is running; released when none is running, the switch is off, or the plugin unloads.
- `conversation.composer.dock` control at the far right of the composer statistics bar: gray when off, blue when on and idle, green with a breathing indicator while a session runs.
- Click the 防休眠 label to open settings and choose whether the display may sleep while the computer stays awake.
- Settings panel includes a live diagnostics check (platform, backend, assertion, state file, route, client) and authenticated error-log export; results are collapsed by default behind a health dot and can be expanded by clicking the heading or description.
- UI copy is localized for Simplified/Traditional Chinese, English, Japanese, Korean, Spanish, French, German, Portuguese and Russian; the README documents a one-line AI install prompt; the in-app settings panel stays focused on runtime options.
- A feature test holds the wake assertion without requiring a running session and only stops when the user stops it, with a 5-minute reminder, a 2-minute re-reminder after dismissal, and a 12-minute burn-in safety auto-stop with a final notice.
- Green breathing state now adds a dot halo, track shimmer and knob glow; the toggle slide also carries a short glow sweep.
- Settings panel follows the DSH raised surface token (`--dsw-alias-bg-layer-1`); test start/stop use blue/red buttons with hover/active feedback, the test clock updates every second, and reminder dialogs animate in and out.
- SVG-only icon set (bed, chevron, close, play/stop, pulse, download, copy, check); the bed icon doubles as the status light with a soft glow, the off-state label is muted, the slash and diagnostics section animate open/closed, and the settings panel also animates out.
- Rounded dot, capsule track, circular knob, and 280ms color/slide transitions.
- Persistent on/off and display-sleep settings in `~/.dsh/plugin-data/dsh-dont-sleep/state.json`.
- Unit and client tests (40 cases), GitHub Actions for Node 22/24.

## License change — 2026-11-30

- New versions are licensed under the custom 免眠 Non-Derivative License 1.0: use and private modification are allowed; publishing modified versions is not. Earlier snapshots published under MIT remain available under MIT.
