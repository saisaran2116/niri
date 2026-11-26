# Niri mobile

Review one cricket delivery directly in React Native. Record a video or choose one from the gallery, then mark and revisit arm horizontal and ball release. Clips and marks stay on the device; marks clear when you replace the clip or restart the app.

## Run

```sh
cd mobile
npm ci
npm start -- --tunnel ngrok
```

On Android, scan the terminal QR code with Expo Go for SDK 58. If the phone and computer share Wi-Fi, you can also run `npm start` and use the LAN QR.

## Review

Choose the bowling arm and add a clip up to 30 seconds and 100 MB. H.264 MP4 is a practical default; codec support depends on the phone. Scrub or nudge the paused video and mark both events in order. Use **Jump to mark** to revisit either one. Mobile review is manual and does not calculate elbow angles.

Run `npm run typecheck` and `node --test review.test.mjs` from this folder to verify the TypeScript and marker rules.

## Android emulator

An Android virtual device named `Niri_Pixel` is configured on this Mac. Launch it in Android Studio Device Manager, then run `npm run android` from this folder. The app uses Expo Go SDK 58.

The bundled practice video and still are by Clément Bucco-Lechat under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). They are cropped and re-encoded from [PCAPH vs CERN CC, Bowling training 3](https://commons.wikimedia.org/wiki/File:PCAPH_vs_CERN_CC_-_20140911_-_Bowling_training_3.webm). See [the footage notes](../docs/footage-spike.md).
