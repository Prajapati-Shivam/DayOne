# 003 · Browser-local progress and history

Stage 2 decision. Use IndexedDB with the small idb wrapper for promise-based transaction completion. Use an in-memory session if durable storage fails. The [save contract](../data-model.md) defines keys, versions, and failure handling.

| Option | Strength | Cost or failure mode |
| --- | --- | --- |
| localStorage with one JSON document | Very little setup for a small demo | Concurrent whole-document writes can lose unrelated reports. A malformed document can obscure the entire history |
| IndexedDB with separate active and report records | Atomic completion, independent recovery, and stale-write detection within a transaction | Asynchronous initialization, schema upgrades and browser tests |
| Server with a database | Central backups and cross-device access | Needs private session identity, network handling, hosting and retention decisions |

One transaction can archive a report and retire the matching active run together. That property and isolation between careers justify the extra storage code. Same-browser resume assumes the same origin, browser profile and retained site data. Clearing data or switching origins loses access. Tell players where work lives before they start. Once a write fails, show a persistent warning and keep play available in the tab. Never silently overwrite newer saved work on retry.
