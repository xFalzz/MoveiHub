# `@xfalzz/moveihub-sdk`

Official zero-dependency JavaScript & TypeScript SDK for **MoveiHub** — Global Cinema Intelligence, Legal Zero-Ad Screening Room, Taste DNA Scoring, and Bunny Stream Path Token V2 Signing.

## Installation (GitHub Packages)

Configure your `.npmrc` to point the `@xfalzz` scope to GitHub Packages:

```ini
@xfalzz:registry=https://npm.pkg.github.com
```

Then install:

```bash
npm install @xfalzz/moveihub-sdk
```

## Quick Start

```js
import {
  MoveiHubClient,
  scoreTasteDna,
  signBunnyStreamPath,
} from "@xfalzz/moveihub-sdk";

const client = new MoveiHubClient({
  baseUrl: "https://moveihub.vercel.app",
  region: "ID",
  locale: "en",
});

// 1. Search global catalog
const search = await client.searchCatalog("Interstellar");

// 2. Authorize zero-ad legal playback
const stream = await client.authorizeStream("sintel-2010", { region: "ID" });

// 3. Check MoveiBot Concierge readiness
const status = await client.getConciergeStatus();

// 4. Sign a Bunny Stream HLS directory path (server-side)
const signed = signBunnyStreamPath({
  cdnHost: process.env.BUNNY_STREAM_CDN_HOST,
  pathPrefix: "/your-video-guid/",
  signingSecret: process.env.STREAM_SIGNING_SECRET,
  ttlSeconds: 3600,
});
```

## Running Tests

```bash
npm test
```

## License

MIT © [xFalzz](https://github.com/xFalzz/MoveiHub)
