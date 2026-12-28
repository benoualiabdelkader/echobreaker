# EchoBreaker

Scroll a feed and watch, on the same screen, the algorithm that builds it. Then change its rules.

**Try it: https://benoualiabdelkader.github.io/echobreaker/** (English, French, Arabic)

A media literacy tool for classrooms, made for the UNESCO Youth Hackathon by Benouali Abdelkader and Yahia Zakaria. It is not a UNESCO product.

## What you can do

| Screen | What happens |
| --- | --- |
| Feed | You like, skip or linger. Beside the posts, the machine shows what it learned, what it will serve next and why, and what it leaves out. When 6 of the last 10 posts share a topic, it tells you the bubble has closed. |
| The machine | Six dials decide what counts. The same person gets two feeds, the usual one and yours, side by side. You can also write a post and see how far each feed carries it. |
| Judge | Twelve posts. Say which ones play with you, then read which words gave them away and where the machine ranks them. |
| Take back | Twenty real settings and habits for TikTok, YouTube, Instagram and every day. |
| Class | A live round: the teacher opens it, each group judges the same ten posts on a phone, and the answers arrive on the board. Also a thirty-minute lesson with printable cards. |

Every post in the app is invented. The pictures only illustrate them.

## How the score works

```
score = 40% topics you like + 30% feelings you react to + 20% attention + 10% freshness
```

A like adds 1 to the topic and 0.5 to its feeling. Lingering adds 0.3 and 0.15. "Not for me" takes away 1 and 0.5. Two more signals exist at 0%: whether the post names its source, and how different it is from the last ones. You turn them up in *The machine*.

This is a teaching model. Real platforms use far more signals and do not publish them.

## AI, if you want it

Everything above runs without AI. In *The machine*, AI can label a post you write and propose a calmer version. Choose a provider (Groq has a free tier) and paste your own key. The key stays in your browser, and only the post you ask about is sent. The AI labels wording. It never says whether a post is true.

## Accounts and server

The server is Supabase: Postgres, sign-in, and one function for the AI. Without its settings the app still runs, on one device, with no account button.

A teacher signs in and opens a round. Groups enter with the code and a name for the group: no account, no email, no name of a child. A group sees only its own answers, the teacher sees them all, and rounds are deleted after 60 days.

```
supabase/migrations/           the tables, who may read them, and the functions the app calls
supabase/functions/echobreaker-ai/  keeps the AI key, counts calls for each person, chooses the model
supabase/deploy.mjs            puts all of it on a Supabase project; safe to run again
supabase/dev/server.mjs        the same server on your computer, with no Docker and no account
src/cloud/                     the only code that talks to the server
```

Tables live in their own schema, `echobreaker`. The browser cannot write to a table: it calls a function, and each function checks who is asking. `tests/server.test.ts` runs the real migrations on a real Postgres and tries to break these rules.

To connect it: copy `.env.example` to `.env.server`, fill in the project and an access token, and run `npm run deploy:server`. It writes `.env.production`, whose two values are public by design. Use a new Supabase project: the script stops if it finds tables it does not know.

To try it locally: `npm run server`, then put `VITE_SUPABASE_URL=http://127.0.0.1:54321` and `VITE_SUPABASE_KEY=local` in `.env.development.local`.

Limits: without an email service (`SMTP_*`), addresses are not confirmed and a forgotten password cannot be reset. *Delete my data* removes what this app holds; the sign-in itself (the email) stays until it is deleted in Supabase.

## Code

React, TypeScript and Vite. No tracking: what you like in the feed stays in your browser. Only live rounds use the server.

```
src/core/engine.ts   score, ranking, learning, bubble: plain functions
src/core/posts.json  49 posts in three languages
src/state.ts         what the app remembers
src/names.ts         names, colours and icons of topics, feelings and signals
src/ai.ts            the only file that talks to an AI provider
src/ui/              one file per screen
tests/               the rules the engine must keep
legacy/              the first version, as it was
```

```
npm ci
npm run dev
npm test
npm run build
```

Each push to `main` is tested, then published.

Icons: Phosphor (MIT). Fonts: Fraunces, Inter, JetBrains Mono, El Messiri, Vazirmatn (OFL).
