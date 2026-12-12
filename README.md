# in

### A strange little sanctuary for becoming braver.

![in: a surreal doorway over a teal ocean beside the words A little strange. A little braver.](docs/screenshots/in-desktop.jpg)

**in** is an interactive inspiration generator that gives encouragement somewhere to go. Enter an impossible landscape, choose what you need courage for, and leave with one small thing you can actually try.

An ocean can hang in the sky. A sentence can open a door. The next step still needs to fit into an ordinary day.

Every spark brings together a believable reframe, a practical action, and a question to return to afterward. You can keep the words that help and collect your own evidence of following through. The aim is to make confidence something you can practice, at your own pace.

## Step inside

1. **Choose what you are facing.** Starting, speaking up, making something, recovering from a setback, finding belonging, or living with uncertainty.
2. **Choose the voice and effort that fit today.** Gentle, grounded, or bold; a tiny, small, or braver action.
3. **Generate a spark.** Each complete piece pairs a surreal perspective with a concrete next step. Recent sparks are rotated out during a visit so you can explore the collection without immediate repetition.
4. **Take what helps.** Save a spark, try its action, or move on. There is no obligation to agree with every sentence.
5. **Keep your own evidence.** Record what you tried and what you noticed. An imperfect attempt counts as something you did.

Your collection belongs to you. There are no public scores, leaderboards, missed-day penalties, or manufactured urgency.

## What is here

| Part | What it does |
| --- | --- |
| Six pathways | Match encouragement to the kind of moment you are in |
| 72 authored sparks | 12 per pathway, each with three voices and three levels of action: 648 combinations |
| Surreal visual world | A floating doorway, small orbiting objects, and a growing constellation of your moments |
| Saved sparks | Keep words you want to return to |
| Evidence collection | Preserve your own attempts and reflections |
| Data controls | Export, validate and import backups, and remove your local collection |
| Portable sparks | Copy the text or download a designed PNG card |
| Offline shell | Revisit the production app after its first complete online load on HTTPS |
| Motion and sound controls | Respect reduced motion and leave ambient sound off until requested |
| Responsive interface | Work on phones, tablets, and desktop screens |

Generation selects from an authored collection. **in does not call an AI model**, invent personal insight, or send your reflections to a service. Its usefulness comes from the fit between a perspective, a manageable action, and your experience of trying it. The app has not been evaluated for clinical efficacy; it is an inspiration and reflection tool.

## Run locally

Use **Node.js 22 or newer**.

```sh
git clone https://github.com/WebWalker3D/in.git
cd in
npm run dev
```

Open the address printed by the development server. Serve the app over HTTP rather than opening `index.html` as a `file://` URL: browser module and storage behavior differs for local files.

```sh
npm test
npm run check
npm run build
```

The production build is written to `dist/`. No package installation is needed. `npm run check` runs syntax checks, 49 tests, and a production build. See [Verification](docs/VERIFICATION.md) for what was checked and the limits of those checks. The application uses browser-native HTML, CSS, and JavaScript; there is no application server, database, model download, or API key to configure.

## Host it

Serve the **contents of `dist/`** from any static web host. Use HTTPS for public hosting. Keep the directory structure intact so module and asset paths continue to resolve.

For GitHub Pages, build the project in a Pages workflow and upload `dist/` using the official Pages artifact and deployment actions. Enable **GitHub Actions** as the Pages source in the repository settings. The app uses relative paths, so a project address such as `https://webwalker3d.github.io/in/` is supported; that example is not a claim that Pages has already been enabled.

Keep `LICENSE`, `NOTICE`, and the attribution available with your deployment. Refer to the complete license for distribution and source availability requirements.

## Your words stay with you

Saved sparks, notes, and preferences live in this browser's local storage. They are not synchronized across devices. Clearing site data can erase them; an export gives you a portable backup. A downloaded backup contains your notes in readable form, so keep it somewhere appropriate for those notes.

The app contains no analytics, advertising, tracking pixels, or third-party runtime requests. A hosting provider can still see ordinary requests for site files. See [Privacy](docs/PRIVACY.md) for the full boundary and [Design](docs/DESIGN.md) for the product decisions.

The portal artwork was generated for this project and ships with the app. Its provenance and prompt are recorded in [Artwork](docs/ARTWORK.md).

## License and authorship

**in by Blaine Bouvier** — Copyright (c) 2026 Blaine Bouvier.

Released under the **Common Public Attribution License 1.0 (CPAL-1.0)**, matching Blaine's public projects. Read [LICENSE](LICENSE) and [NOTICE](NOTICE). The visible attribution links back to this source repository.
