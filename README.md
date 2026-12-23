# LinkedOut 🐯

**A very fat tiger asks you to stop scrolling LinkedIn. Then he stops asking.**

You opened LinkedIn to reply to one message. That was a while ago. After one minute on the feed, a small-hearted, large-bellied tiger waddles in and politely suggests lunch. Ignore him and he comes back every minute, less politely.

## The six acts

| Minute | Mood | What he does |
| --- | --- | --- |
| 1 | Adorable | Waddles in, waves, asks if you have a snack |
| 2 | Needy | Climbs on a post, falls off it, stays on the floor |
| 3 | Unimpressed | Taps his watch and slowly pushes posts off the edge, maintaining eye contact |
| 4 | Hungry | Learns it's called a feed. Eats it. Gets fatter |
| 5 | Furious | Roars, claws the screen, needs a short sit |
| 6 | Seated | Falls from the sky onto your screen, counts down 10 seconds, drags the tab shut |

Stop him at minute 6 and he climbs back up and does it again a minute later. He has nowhere to be.

You can poke the belly at any time. He has opinions about it.

## House rules

- **Only the feed counts.** Jobs, messages and profiles are safe. He respects paperwork.
- **The clock pauses** when the tab is hidden or unfocused, or after 45 seconds without input.
- **He calms down.** After a one-minute grudge, he forgets one second of scrolling for every second you're away.
- **Escape always dismisses him.** At minute 6, Escape or the stay button also stops the countdown.
- **He won't close the tab on unfinished text.** If he finds some in a post, comment or message box, he waits, with remarks.
- **The leave button closes the tab.** So does he, eventually.
- **No posts are harmed.** They only look eaten. Nothing on LinkedIn is really changed.

The popup has an on/off switch, sound (off by default) with volume, and a pace setting for how quickly he loses patience.

If your system asks for reduced motion, he honours `prefers-reduced-motion`. He was looking for an excuse to move less.

## Install

The tiger has not done his Chrome Web Store paperwork. He sat on it.

1. `npm install`
2. `npm run build`
3. Open `chrome://extensions` and turn on **Developer mode**
4. Click **Load unpacked** and choose the `dist` folder
5. Open the LinkedIn feed and wait one minute

## Development

```bash
npm run check   # types
npm test        # unit tests
npm run build:test   # same extension, but he turns up every 10 seconds
npm run demo    # opens a fake feed with a button for each minute
```

The demo and the extension both build into `dist`, so run `npm run build` again before reloading the extension.

The tiger is hand-drawn SVG and his noises are synthesised in code, so there are no photos or audio files. Everything he says is in [`src/lines.ts`](src/lines.ts).

## Privacy

All data stays in your browser: your settings, today's feed time and how cross he is. No tracking, no accounts, no server. The extension asks for the `storage` permission and access to `www.linkedin.com`, and nothing else.

He knows how long you scrolled. He won't tell anyone. He only knows a pigeon.

## FAQ

**Will this improve my career?** He believes so. He also believes the cursor is cheese.

**Is he okay?** He's magnificent.

## License

[MIT](LICENSE)
