# Security

Please do not open a public issue for a security problem. Use **Security > Report a vulnerability** on the GitHub page of this repository. Only the maintainers can read it. You should hear back within a week.

What is worth reporting:

- code in the game that lets a link or a file run something in a player's browser
- a way to break or misuse the visitor counter (`live/`)
- a harmful or stolen package among the dependencies
- personal data or a password that got into the repository

Only the current version at the public address and the `main` branch are looked after.

## What the game knows about players

The public site counts visits: loading time, time played, frames per second, distance, and places reached. Each visit has a random number that is gone when the page closes. The counter stores no name, IP address or cookie (`live/counter.js`, `src/core/live.ts`). Copies of the game on other addresses report nothing. The site is hosted by Cloudflare, whose Web Analytics counts page views.
