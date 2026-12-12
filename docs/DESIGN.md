# Designing in

## Intent

The request was to build an inspirational generator called **in**, make it genuinely useful for building confidence, take its appearance into surreal territory, and use Blaine Bouvier's usual public-project license. The repository was empty when this implementation began.

The design choices below were made by the implementation team to satisfy that request. They are not additional requirements attributed to the user.

## The central loop

**A perspective → a manageable action → an observation of what happened.**

An inspiring sentence can be a starting point. The app also gives the person a concrete step and a place to notice their own effort. Its evidence collection is a personal record of attempts, not a score that claims to measure confidence.

Each spark is a coherent authored item containing a title, central line, explanation, scaled action, and reflection question. Its parts are written together. Selection can vary which piece appears, but it does not assemble unrelated motivational clauses or pretend to infer a visitor's personality.

## Approaches considered

| Approach | Benefit | Tradeoff |
| --- | --- | --- |
| Random quotation feed | Simple to explore and easy to maintain | Gives little help translating a thought into action |
| Model-backed conversational coach | Open-ended language and personalization | Needs a service, sends input away from the browser, and requires substantially more evaluation |
| Authored interactive generator | Reviewable language, purposeful actions, and browser-local operation | Finite content; no open-ended understanding of a person's circumstances |

The authored generator was chosen. It offers a complete useful interaction without accounts, inference costs, or a promise of understanding that the software cannot fulfill.

## Product behavior

Six pathways organize common situations: begin, speak, create, recover, belong, and uncertain. They are situations rather than diagnoses. A visitor chooses a voice—gentle, grounded, or bold—and an amount of effort—tiny, small, or brave.

The voice changes the actual wording. The effort changes the action, rather than simply labeling the same task differently. Even the braver actions should remain realistic and bounded. No piece should equate achievement with personal worth, shame someone for needing support, promise a result, or frame someone else's boundaries as obstacles to defeat.

Recent-card avoidance makes repeated generation useful while preserving coherent pieces. Every pathway has multiple complete items. When a collection is exhausted, rotation can begin again; the app does not claim infinite original writing.

Saved sparks preserve useful language. Evidence entries preserve attempts and optional observations. There are no streaks, rank, competitive comparisons, or notifications demanding a return.

## Art direction

The surreal world provides space for a different perspective. Impossible objects and landscapes should feel deliberate, with a strong composition, clear typography, and calm readable surfaces. Practical controls remain familiar even when the setting is strange.

Decoration must not obscure the spark or its next action. Mobile layouts retain the complete experience. Motion is optional, operating-system reduced-motion preferences are respected, and sound starts only after a deliberate user action. Ambience should never be required to understand or use the app.

## Architecture

The application is static HTML, CSS, and JavaScript using browser-native modules. Content, selection, persistence, and presentation are separate modules. The content engine accepts an injectable random function so selection behavior can be checked without fragile statistical assertions.

Persistence is a versioned, validated local-storage document with an in-memory fallback. Inputs from storage and imported files are untrusted. Text is rendered as text, fields and collection sizes are bounded, invalid imports are rejected before replacing data, and write failures must be visible rather than silently presented as durable saves.

A static build can be deployed at the root of a domain or a project subpath. No backend or API key is required. The absence of a backend also means there is no account recovery or cross-device synchronization; export is the user's portable backup.

## Verification

Focused tests cover meaningful risks: selecting the intended pathway, actual voice and effort differences, recent-card rotation, bad-option fallbacks, corrupted storage, blocked storage, quota failure, duplicate saves, removal, and import/export boundaries.

UI verification should cover the main journey, mobile overflow, keyboard access, readable contrast, reduced motion, dialogs, and data controls. Passing software checks establishes implementation behavior. It does not establish that using the app improves confidence, and this release makes no such measured claim.

## Authorship and distribution

The project uses CPAL-1.0, with the full license copied from Blaine's Quantum Leap project and only its project-specific identity fields changed. The source link and **in by Blaine Bouvier** attribution belong in the visible application and accompanying distribution notices.
