# DayOne v0.1.0

The first release candidate includes six playable professions, a guided Developer demo, and two outcomes per workday. It uses synthetic scenarios at Harbor Parcel. Players can resume accepted steps, restart a workday, review the evidence behind each result, and compare two reports. Enjoyment and confidence are optional reflections.

The career hub and comparison screens show saved work. The mobile task board opens on demand. The app serves DM Sans and the compass icon locally.

## Run the source archive

Extract `DayOne-0.1.0.zip` into an empty folder. Open a terminal in the extracted `DayOne-0.1.0` directory with Node.js 24 and npm installed.

```sh
npm ci
npm run build
npm run start -- --hostname 127.0.0.1 --port 3000
```

Open [the local demo](http://127.0.0.1:3000) and follow the [walkthrough](demo-script.md). Use a fresh browser profile for a demonstration. The build needs access to the npm registry or a populated cache. The running website needs no account or API key.

## Deployment

The [hosting decision](adr/001-application-stack.md) requires a Node.js server for dynamic workday and report routes. The live URL is pending. For an approved Node.js host, use the repository root, Node 24, `npm ci` for installation, `npm run build` for the build and `npm run start` for the server. Keep the host's assigned port, serve the site at its origin root, and enable HTTPS. The app needs no custom environment variables.

After deployment, check the home page, `/work/developer-demo` and `/compare` in a fresh profile. Complete a run, reload its report URL in the same profile and compare two outcomes. Verify that the icon and font load from the same origin. Record the URL, deployed SHA and observed results in the release evidence.

## Submission checklist

- [x] Public repository and Stage 7 CI verified.
- [x] Source release candidate, setup instructions, demo and evidence pack prepared.
- [ ] Confirm actual model and effort settings against the original sessions.
- [ ] Review the release materials and approve the Stage 8 push.
- [ ] Confirm CI on the published release commit.
- [ ] Choose an approved host or publish the tested archive if accepted by the organizer.
- [ ] Verify the external link and rehearse the demonstration with a fresh profile.
- [ ] Complete outstanding keyboard, assistive technology and layout checks in the [acceptance map](traceability.md).

## Limits

Browser storage is specific to the origin and profile. Clearing site data removes progress. A storage failure leaves work in memory until the tab closes or reloads. Reports describe simulation choices. The project uses bounded inputs and bundled fixtures. The remaining verification scope is recorded in the [release record](evidence/stage-08/record.md).
