# Filming planner

Plan the shots for a video by story part (Hook, Setup, Main moment, Ending), then tick them off on your phone on the day. A strip at the top shows how full each part of the story is.

Built with Next.js, TypeScript and Firebase (Firestore + Google sign-in).

## Features

- Projects with a shoot date, story parts (each with its job in the story) and notes
- Shots with a type tag (Wide, Close-up, POV...) and a "for" tag (Thumbnail, Short, Payoff...)
- Must-get stars, a "Hide done" filter, live sync between phone and laptop
- **Import**: paste a project as JSON (for example one planned in a chat with Claude)
- **Copy as JSON**: copy a project back out, ticks included

## Change the accent colour

It's one variable at the top of `src/app/globals.css`:

```css
:root {
	--accent: #e8b65c;
```

Everything else (buttons, tags, progress, the strip) is mixed from it.

## Set up Firebase (once)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and create a project. Analytics is not needed.
2. **Build > Firestore Database > Create database.** Pick a location in Europe (for example `eur3`), start in production mode.
3. **Firestore > Rules:** replace the rules with the contents of `firestore.rules` and publish.
4. **Build > Authentication > Get started > Google**, turn it on and save.
5. **Project settings > Your apps > Web (`</>`)**, register an app, and copy the config values.
6. Copy `.env.example` to `.env.local` and fill in the values.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Test without touching real data

The Firebase emulators need Java 25 or newer.

```bash
npm run emulators                            # in one terminal
NEXT_PUBLIC_USE_EMULATORS=true npm run dev   # in another
```

The sign-in screen then shows a "Test sign-in" button. Emulator data is wiped when you stop them.

## Deploy on Vercel

1. On [vercel.com](https://vercel.com), **Add New > Project** and import this repo.
2. Under **Environment Variables**, add the six `NEXT_PUBLIC_FIREBASE_*` values from `.env.local`.
3. Deploy.
4. Back in Firebase: **Authentication > Settings > Authorized domains**, add your Vercel domain (for example `filming-planner.vercel.app`), or Google sign-in will fail there.

## Import format

`examples/lemmy-tribute.json` is a full example. The shape:

```json
{
	"name": "Lemmy tribute vlog",
	"date": "2026-12-26",
	"notes": "Optional",
	"parts": [
		{
			"name": "Hook",
			"goal": "Its job in the story",
			"shots": [
				{
					"text": "What to film",
					"note": "Optional",
					"types": ["Talking head"],
					"for": ["Thumbnail"],
					"must": true
				}
			]
		}
	]
}
```

Only `name`, `parts`, each part's `name` and each shot's `text` are required.

## Data

```
projects/{projectId}             name, date, parts[], notes, archived, ownerId, createdAt
projects/{projectId}/shots/{id}  partId, text, note, types[], purposes[], must, done, order
```

The rules in `firestore.rules` only let a signed-in user read and write their own projects.
