# Data attribution

The file `ai-artists.js` contains data derived from **Soul Over AI**.

- **Project:** Soul Over AI — a public index of AI-generated and AI-assisted music
- **Link:** https://souloverai.com (data: https://github.com/xoundbyte/soul-over-ai)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Changes made:** the original dataset was reduced to each artist's name and its YouTube channel ID, Spotify artist ID and Apple Music artist ID. Entries marked as removed were skipped. No other changes.

> Data provided by *Soul Over AI* (https://souloverai.com). Licensed under CC BY 4.0. Modified from the original.

The Soul Over AI list is crowd-sourced and reflects point-in-time, probabilistic assessments. Some artists may have stopped using AI, and some entries may be wrong. This extension does not endorse or verify any entry. Soul Over AI says it does not endorse this project either.

The rest of this repository (everything except `ai-artists.js`) is under the MIT License, see `LICENSE`.

## Updating the data

```
node scripts/build-ai-list.js
```

downloads the latest dataset and regenerates `ai-artists.js`. Note that the upstream repository is marked as deprecated (the project moved to https://github.com/xoundbyte/zoundhub), so the data may be out of date.
