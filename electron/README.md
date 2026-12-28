# Desktop process

Run with `pnpm desktop:dev` only after `pnpm build:windows` and adding the vetted GOWA Windows binary at `engine/gowa.exe`.

The launcher is deliberately fail-closed if services are missing. This is a development scaffold; the SQLite migration and GOWA message-processing route must be finished before end-to-end operation.
