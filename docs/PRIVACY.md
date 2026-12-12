# Privacy in in

This document describes the application in this repository. A modified deployment may behave differently; the source is available for inspection.

## What the app keeps

The app stores saved sparks, evidence entries, optional notes, and preferences in the current browser's local storage. Evidence can include a date, the spark or action it refers to, and the words you choose to write.

The app has no account system. This data is not synchronized between devices, browser profiles, or different hostnames. The same site opened in another browser can have an entirely separate collection.

## What leaves the browser

The app does not transmit your notes, collection, or selections to an application server. Spark generation happens locally using an authored collection. There are no AI API calls, analytics, advertisements, tracking pixels, or external runtime services in the application.

Loading the site still requests its HTML, JavaScript, styles, and assets from the host. The hosting provider may process ordinary request information such as an IP address, user agent, and request time according to its own policy. This application does not control the host's logs.

Opening an external source or attribution link navigates to that destination. Its own privacy practices then apply.

## Local does not mean encrypted

Browser-local data is not an encrypted vault. Someone with access to your browser profile or device may be able to read it. Software that can run in the same website origin may also be able to access it. Avoid writing information you would not want kept in that environment, especially on a shared device.

The application renders notes as text and validates stored and imported data. These safeguards protect the app's input boundaries; they do not make a compromised device or malicious hosting environment safe.

## Backups and imports

Export creates a JSON file containing your collection and preferences. The file is readable text and may include private reflections. Keep or share it with the same care you would give the notes themselves.

Import checks the file's structure and accepted field sizes before replacing the current collection and preferences. Import is intended for this app's exported format, not arbitrary journal files. Export the current collection first if you want to retain it. A rejected file leaves the current collection unchanged.

## Deleting data

Use the application's removal and clear controls to remove entries or the local collection. Browser site-data settings can also erase the data. Removing local data does not remove copies you previously downloaded, shared, or backed up elsewhere.

Clearing browser data, deleting a profile, or losing a device can remove the collection. Private browsing and storage limits can also prevent durable saves. When persistent storage is unavailable, the app can keep a collection for the current session and report the limitation; a successful in-memory update should not be mistaken for a durable backup.

## Sound and motion

Ambient sound is optional and begins after a user interaction. It does not require the microphone or upload audio. Motion can be reduced, and the app respects the browser's reduced-motion preference.

## Purpose

in is an inspiration and reflection tool. It is not a confidential clinical record or a service that monitors what you write. The application has not been evaluated for clinical efficacy.

Source and issue tracker: [github.com/WebWalker3D/in](https://github.com/WebWalker3D/in).
