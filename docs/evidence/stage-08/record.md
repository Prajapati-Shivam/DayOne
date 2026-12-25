# Stage 08 — Release candidate v0.1.0

The [Stage 8 prompt](prompt.txt) and [evidence index](../INDEX.md) cover the eight-stage lifecycle. The working tree was clean at `54c21d1cb481b9ea503e0de7a1f19316c372c57a`. The [Stage 7 record](../stage-07/record.md) reports successful local tests, with remaining accessibility work.

## Public status

The GitHub API returned public visibility for [Prajapati-Shivam/DayOne](https://github.com/Prajapati-Shivam/DayOne) and the same Stage 7 SHA for main. [CI run 51730579288](https://github.com/Prajapati-Shivam/DayOne/actions/runs/51730579288) completed successfully on that SHA. [Observed workflow results](public-ci.txt). The release commit is local. Its CI, a public archive URL and a live deployment remain pending.

## Clean build

Windows, Node.js 24.11.1, npm 11.7.0 and installed Chrome. A separate directory received the tracked source from `git archive` and the two [release checks](../../../e2e/release.spec.ts). The first archive converted LF to CRLF, causing 55 Prettier warnings and exit 1. [Initial output](archive-crlf.txt). The replacement used `git -c core.autocrlf=false archive --format=zip --prefix=DayOne-0.1.0/ --output=out/DayOne-candidate-lf.zip HEAD` to preserve the tracked line endings.

The [first LF candidate](candidate-first.txt) passed clean installation and compilation. The first browser run passed 23 tests. A reference-lookup assertion matched text in both the timeline and the open Designer document. Scoping the assertion to the expanded document resolved the ambiguity. The [verification log](checks.txt) records the clean install and the full recheck after that test correction. Package warnings identified deprecated ESLint 9 and whatwg-encoding. The npm audit reported zero known vulnerabilities.

| Command | Exit | Result |
| --- | ---: | --- |
| `npm ci --no-fund --prefer-offline` | 0 | 477 packages installed |
| `npm run typecheck` | 0 | TypeScript passed |
| `npm run lint` | 0 | ESLint passed |
| `npm run format:check` | 0 | Prettier passed |
| `npm test` | 0 | 33 tests across six files |
| `npm run build` | 0 | Next.js production build |
| `npm run test:e2e` with `PLAYWRIGHT_CHANNEL=chrome` | 0 | 24 browser tests |

## Release coverage

The production browser tests cover all six professions, both endings, invalid submissions, reload, restart, reflection and comparison. The new release checks open each career's reference documents and first task, verify the font and icon, and check for external browser requests. A page-scoped simulated IndexedDB write failure verifies the memory warning, continued play and recovery of the last saved step after reload.

## Packaging and limitations

Use the [release notes](../../release-notes.md) for the source archive, deployment and remaining checks. The final ZIP is generated from the commit containing this record. Its SHA and SHA-256 checksum are recorded alongside the local archive. The [acceptance map](../../traceability.md) records remaining keyboard, assistive technology and viewport checks. Model picker and effort settings await user confirmation. Public deployment, publication and submission need authorization.
