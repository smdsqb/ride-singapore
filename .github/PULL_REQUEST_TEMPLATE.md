**What changes, and why**


**How you checked it**
<!-- Anything visible: a picture before and after. Anything that can cost time: `npm run perf` before and after. -->


**If it adds or changes a building** (accurate buildings are our top priority, see CONTRIBUTING.md; otherwise delete this part)
<!-- A real photo (your own or openly licensed) and a picture from the game, from the same spot, side by side. -->

- [ ] Place, outline, height, number of floors and bays, colours and signs are those of the real building
- [ ] Every fact has its source in `docs/research/landmarks/<id>.json`; what I do not know is marked as a guess and listed here
- [ ] The result of `npm run accuracy -- <id>` is here

**Every pull request**

- [ ] `npm run types` and `npm test` show nothing new
- [ ] Facts have a source; guesses are marked `guess:`
- [ ] Nothing comes from Google, Apple, Bing or Esri maps, not even measurements
- [ ] New third-party files have an entry in `credits/`
- [ ] I have the right to give this under the licences in LICENSING.md
