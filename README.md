# Niri

A browser workspace for reviewing one cricket pace-bowling delivery. Built with Next.js App Router, React, TypeScript, Tailwind CSS and daisyUI.

## Run

Requires Node.js 24 or newer.

```sh
npm ci
npm run auth:setup
npm run dev
```

Open http://localhost:3000. Use **Try an example** to see a real left-arm delivery with approximate event marks and two qualitative technique observations. It is pre-reviewed as **Inconclusive** because the view obscures the bowling joints.

## Mobile app

The React Native app supports recording or importing a clip and manually marking and revisiting the two bowling events on the phone. See the [mobile README](mobile/README.md) for Expo setup and limits.

To review your own clip, open **Review studio** and choose an MP4, WebM or MOV under 30 seconds and 100 MB. Decoder support depends on the browser and codec. H.264 MP4 is a practical default. Select the bowling arm, pause and seek to the two events, and mark the visible joints if the clip supports an estimate. Add your check-in and timestamped technique notes. Files and check-in answers stay in the active tab and clear when you switch clips or reload.

With the video focused, press **Space** to play or pause and **← / →** to move 0.02 seconds. Select **Preview coach report**, then **Print or save PDF** to share marked stills, technique notes and the elbow-angle chart when available. Include the player check-in only if you want it in the report.

## Accounts

Open **Account** in the header to sign in or create an account. The setup command generates a private secret in `.env.local`. On the first account request, Niri creates the SQLite database at `.niri/auth.sqlite`. Keep both files to preserve your local accounts and sessions. The review studio also works without an account.

For self-hosting, set a random `BETTER_AUTH_SECRET` of at least 32 characters and set `BETTER_AUTH_URL` to the HTTPS origin. Use a persistent writable disk for the SQLite file. Set `NIRI_AUTH_DB_PATH` to override its location. This setup is for a single Node.js server. Email verification and password recovery require an email service and are not configured.

## Verify

```sh
npm test
npm run typecheck
npm run build
# With Google Chrome installed:
npm run test:auth
npm start
# With Google Chrome installed and the site running in another terminal:
npm run test:browser
```

The build and development scripts use Webpack because this environment blocks Turbopack's local CSS worker. The browser smoke test uses the production site by default and accepts `BOWLER_TEST_URL` for another local port.

## Method and limits

- A real-clip [MediaPipe spike](docs/footage-spike.md) did not reliably track the bowling arm, so the release uses manual event and joint marking. The bundled example has qualitative observations and no numeric estimate. Uploaded clips always start with empty review data.
- The reported value is the largest increase in the projected 2D elbow angle between chronological marked samples inside the action window. The elbow angle uses the two image-plane vectors from elbow to shoulder and elbow to wrist. Both event frames and at least one interior sample are required with gaps of at most 120 ms and reviewer confirmation of the view, joints and timing. The 12°–18° inconclusive band is a Niri rule, not a validated error bound.
- Seek nudges move 0.02 seconds. Browser decoding, variable frame rates, viewpoint and motion blur limit the precision of frame selection. A short clip is assumed to contain one delivery. Single-camera video cannot reliably separate hyperextension or duplicate the ICC assessment protocol.
- Player-reported workload and video observations are separate. Reported bowling pain routes the player to qualified clinical review and suppresses practice cues. Release consistency needs comparable deliveries.
