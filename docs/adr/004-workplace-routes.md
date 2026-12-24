# 004 · Next.js workplace routes

Stage 4A uses the App Router path `/work/<slot>` for the workplace. The server validates the slot name and renders the client workspace shell. The workspace loads session state and reports from IndexedDB in the browser. The original [architecture](../architecture.md) described a hash route because the original Vite deployment was static.

The landing page links to separate standard and guided Developer slots. A completed report can be reopened from that slot's history. Stage 4D adds `/report/<runId>` and `/compare`. Both routes read browser-local reports after hydration. These routes require the Next.js deployment described in [001](001-application-stack.md).
