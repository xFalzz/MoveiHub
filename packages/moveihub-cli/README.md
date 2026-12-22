# `@xfalzz/moveihub-cli`

Zero-dependency command-line companion for **MoveiHub** — search the global catalog, authorize zero-ad legal Screening Room streams, inspect local JSON manifests, and sign Bunny Stream Path Token V2 URLs from your terminal.

## Installation (GitHub Packages)

```bash
npm install -g @xfalzz/moveihub-cli --registry=https://npm.pkg.github.com
```

## Commands

```bash
moveihub status
moveihub search "Interstellar"
moveihub watch sintel-2010
moveihub catalog --data-dir ./data --zero-ad
STREAM_SIGNING_SECRET=... moveihub sign --host vz-xxx.b-cdn.net --prefix /video-guid/
```
