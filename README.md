# Poo in the toilet game

A toilet training game for toddlers. Pick a blocky friend who needs a poo, then tap one big button for each step: sit, push, wipe, flush and wash hands. Every round earns a gold star.

<p>
  <img src="screenshots/1-title.png" width="200" alt="Title screen with three blocky friends to choose from">
  <img src="screenshots/2-need-a-poo.png" width="200" alt="A green dinosaur in a small bathroom thinking about a poo">
  <img src="screenshots/3-plop.png" width="200" alt="The dinosaur on the toilet with a close-up of the poo in the bowl">
  <img src="screenshots/6-super-star.png" width="200" alt="A friend in a crown cheering under a rainbow with five gold stars">
</p>

## Play it

**On a computer:** download `index.html` and open it in a browser. There is nothing to install and it works offline.

**On a phone or tablet:** the game needs a web address. GitHub Pages gives you one for free. In this repository go to Settings, then Pages, and deploy from the `main` branch.

## How a round works

| Step | What to tap | What happens |
|---|---|---|
| Sit | The toilet | The friend walks over and hops on |
| Push | The friend, three times | Plop, with a close-up of the bowl |
| Wipe | The toilet roll | The paper goes in the toilet |
| Flush | The red button | Bye bye poo |
| Wash | The sink, then scrub three times | Bubbles to pop |

The big button at the bottom always works too.

- Each step is spoken out loud. The prompt repeats if nobody taps for a while.
- Three taps in the wrong place count as a right one, so nobody gets stuck.
- Every fifth star brings a rainbow. After the first five, the friends wear crowns.
- The duck quacks.

On a keyboard, press 1, 2 or 3 to pick a friend, space for the big button and M for sound.

## For grown-ups

- Sound starts on the first tap. If it stays quiet, check the device is not on silent.
- There are no adverts, accounts or tracking.
- The stars, the last friend chosen and the sound setting are saved in the browser on that device.

## How it is built

The whole game is one file, `index.html`, written in HTML, CSS and JavaScript with no libraries.

- **Art:** drawn in code on a small canvas and scaled up, which gives the chunky look.
- **Sound effects:** made in the browser with Web Audio.
- **Voice:** the device's own speech, in a British English voice where it has one.

To change it, look for these in the script:

| Name | What it controls |
|---|---|
| `HEROES` | The three friends and their colours |
| `ACT` | The steps, their order and most of the words shown and spoken |
| `sfx` | The sound effects |

## Test it

You need [Node.js](https://nodejs.org) 20 or later.

```
npm install
npx playwright install chromium
npm test
```

The test plays full rounds in a headless browser by touch and by keyboard. It checks every step, the saved stars, stray taps and four sizes of screen. `npm run screenshots` does the same and refreshes the pictures above.

## Licence

[MIT](LICENSE). You can use, change and share the game, including commercially, as long as the copyright notice stays with it.

The characters, art and sounds were made for this project. The game contains no third-party code, fonts, images or audio. The test uses [Playwright](https://playwright.dev) (Apache 2.0), which is installed separately and is not part of the game.
