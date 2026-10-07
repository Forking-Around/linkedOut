# LinkedOut 🐯

### Because apparently we need a tiger to stop scrolling LinkedIn.

You opened LinkedIn to reply to one message.

Then you checked the feed.

Then someone got promoted.

Someone launched a startup.

Someone raised $14 million.

Someone woke up at 4 AM and learned seven life lessons before breakfast.

And somehow…

**everyone is humbled.**

You've been scrolling for 9 minutes.

LinkedOut fixes this.

Not with productivity advice.

Not with another screen-time chart.

Not with AI.

**With a tiger.**

## How it works

**0 minutes**

🙂 Scroll away.

**2 minutes**

🐾

Wait.

Were those paw prints?

**3 minutes**

🐯

Oh no.

**5 minutes**

🐯😠

He's back.

**7 minutes**

🐯💢

You were warned.

**9 minutes**

🐯

The tiger is now questioning your life choices.

**11 minutes**

💀

At this point, this is between you and the tiger.

LinkedOut counts only active feed consumption. The clock pauses when the tab is hidden, the window loses focus, you go idle, or you navigate to Jobs, Messages, Profiles, Notifications, Search, or Settings. The tiger has boundaries.

## Why?

Because apparently this:

> "You've spent 5 minutes on LinkedIn."

is easy to ignore.

But this:

> 🐯 ROARRRRRR

might work.

## Install locally

The tiger has not yet completed Chrome Web Store paperwork. Apparently there are forms.

1. Install dependencies with `npm install`.
2. Build with `npm run build`.
3. Open `chrome://extensions`.
4. Turn on **Developer mode**.
5. Choose **Load unpacked** and select the generated `dist` folder.
6. Open the LinkedIn feed and make one questionable decision after another.

## Development

```bash
npm install
npm run check
npm test
npm run build
```

The codebase is deliberately boring in the best way:

- Manifest V3
- Vanilla TypeScript, HTML, and CSS
- a pure, unit-tested escalation engine
- one lightweight content-script timer
- an isolated Shadow DOM tiger UI with real wildlife photos
- no framework, backend, authentication, AI, or startup pitch deck

## Privacy

Your embarrassing LinkedIn scrolling habits stay between:

**you, your browser, and the tiger.**

Nothing leaves your device. LinkedOut has no backend, accounts, analytics, telemetry, post collection, profile collection, or browsing-history uploads. Settings and daily usage totals live in `chrome.storage.local`.

## Accessibility

LinkedOut respects `prefers-reduced-motion`. The tiger peeks, stalks, guards, and pounces using lightweight CSS animation. The roar is off by default, deliberately quiet when enabled, and procedurally generated—no mysterious jungle MP3 following you around the internet.

Tiger photograph sources and licenses are documented in [`assets/tigers/README.md`](assets/tigers/README.md).

The popup uses a curious close-up tiger, the 3-minute check-in uses a round snow tiger, and the 5-minute reminder uses a nose-boop close-up. At 7 minutes and beyond, the original snarling tiger returns. All photos are bundled locally; CSS animates their frames and positions, with reduced-motion support.

## FAQ

### Is this scientifically proven?

Absolutely not.

### Will this improve my career?

Probably not.

But neither will reading your 47th "I'm thrilled to announce" post.

### Can I disable the roar?

Yes.

We also have jobs.

### Why a tiger?

Why not?

### Can the tiger actually close LinkedIn?

Only when you press **I'm Leaving 🫡**.

Consent matters.

Even to tigers.

## Contributing

Bug reports are welcome. Tiger psychology opinions will be reviewed by the tiger.

Please keep the product focused:

**Scroll → 🐾 → Tiger → Ignore → Angrier Tiger → Eventually close LinkedIn.**

If your pull request needs Kubernetes, it has gone terribly wrong.

## One rule.

**Scroll responsibly.**

Or don't.

🐯 **The tiger will find you.**
