# E-Chatbot Pro — Standalone Windows v0.1.0 (development)

## Status
Electron scaffold, isolated Nuxt runtime, SQLite schema, GOWA connector foundation. **Not yet a validated production installer.** The existing PostgreSQL/Meta implementation on main is unchanged.

## Architecture
Electron main (sandboxed BrowserWindow) → local Nuxt/Nitro (127.0.0.1:31640) → SQLite at %APPDATA%/e-chatbot-pro → Gemini HTTPS.
GOWA binary runs as a separate child process on 127.0.0.1:3001; Nuxt invokes its REST API and accepts signed GOWA message callbacks. No Meta Cloud API or public tunnel is required.

## Local Windows development (no administrator and no Actions)
Install Node.js LTS as a user and pnpm (Corepack is fine). Checkout the develop/windows-electron-v0.1.0 branch.
1. Run `pnpm install`, then `pnpm build:windows`.
2. Download and verify an official Windows amd64 GOWA release; store as `engine/gowa.exe` (ignored from Git).
3. Create a local `.env` file from `.env.windows.example`; set a Gemini API key (optional until AI tested), admin password and session secret.
4. Start `pnpm desktop:dev` (Electron opens with local services).
5. After packaging is verified, build locally: `pnpm dist:win`. Installer output is `release/`. No GitHub Actions.

**Note:** Because Nuxt currently uses PostgreSQL schema and Neon, replacing all database imports with SQLite is a required migration task before the app works offline. The SQLite schema is a first step, not a completed switch. Similarly GOWA adapter and event parsing require integration tests. Do not distribute this as a finished chatbot.

## Security
Bind both services to loopback. Never expose REST endpoints to LAN. Keep API keys, sessions and SQLite files under per-user data directory. GOWA is an unofficial WhatsApp interface and can trigger account restrictions; use with permission and comply with WhatsApp rules.

## Attribution and licensing
Upstream YThana/ecommerce-whatsapp-bot currently has no LICENSE file or declared GitHub license; public access alone does not grant commercial redistribution rights. Obtain explicit permission before distributing derivatives. GOWA independently declares MIT; preserve its license notices. Do not claim the entire application is MIT by inheritance.
