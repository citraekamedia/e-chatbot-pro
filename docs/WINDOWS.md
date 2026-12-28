# E-Chatbot Pro — Standalone Windows v0.1.0 (development)

## Status
Electron scaffold, isolated Nuxt runtime, SQLite schema, GOWA connector foundation. **Not yet a functional offline application or validated installer.** Existing PostgreSQL/Meta implementation on main remains unchanged.

## Architecture
Electron main (sandboxed BrowserWindow) → local Nuxt/Nitro (127.0.0.1:31640) → future SQLite database at %APPDATA%/e-chatbot-pro → Gemini HTTPS.
GOWA binary is launched as a separate child process on 127.0.0.1:3001; Nuxt calls its REST API and a separate signed webhook endpoint is scaffolded. No Meta Cloud API or public tunnel is intended for the completed Windows edition.

## Development on Windows without admin / GitHub Actions
Use a user-installed Node.js LTS runtime and pnpm. Checkout `develop/windows-electron-v0.1.0`.
1. Run `pnpm install --no-frozen-lockfile` (desktop dependencies were added, lockfile must be regenerated and committed after testing).
2. Run `pnpm build:windows`.
3. Download an official matching Windows amd64 GOWA release and verify its SHA-256; save as `engine/gowa.exe` (ignored).
4. Set a Gemini API key, admin password and session secret in your user environment. Do not commit credentials.
5. Execute `pnpm desktop:dev` to test the desktop scaffold.
6. When migration and tests are complete, run `pnpm dist:win` for a per-user NSIS installer in `release/`.

**Known blockers:** Existing app uses PostgreSQL/Neon; the SQLite schema does not yet replace the database implementation. GOWA webhook deliberately rejects unhandled events with HTTP 503 instead of falsely accepting and losing messages. QR pairing, business message handling, installer packaging of Nuxt dependencies, session authentication, and GOWA binary flags must be validated. A working Electron shell is not a working AI chatbot.

## Security / compliance
Bind services to loopback. Avoid exposing REST endpoints to LAN. Keep credentials, session files and SQLite data in a per-user folder; ensure the UI can securely obtain its login password rather than displaying a random password to users. GOWA is unofficial and carries WhatsApp account restriction risks.

## Third-party attribution
Original source: https://github.com/YThana/ecommerce-whatsapp-bot — public repository but no LICENSE file or declared license at review time. Get explicit permission before redistributing a commercial derivative. GOWA separately declares MIT; retain its license notice. No assertion that this entire product is MIT.
