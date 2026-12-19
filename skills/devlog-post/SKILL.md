---
name: devlog-post
description: Use when writing a devlog or blog post for spartangamestudios.com — turning work done in a session (an investigation, a feature, a launch, a design decision) into a post on the studio site. Triggers on "write a blog post", "make a devlog", "blog about what we did", "post this on the studio site", "write this up for the devlog". Covers sourcing the story, the studio voice, what must stay private, the post's data format in src/data/devlog.ts, and checking it renders.
metadata:
  author: atticusofsparta
  version: 0.1.0
---

# Devlog post

Turn real work into a post on **spartangamestudios.com/devlog**. The site owns
the archive and the SEO; socials only link to it. A post is a data entry, not a
page: adding one never touches a component.

## 1. Find the story before writing

A devlog is worth reading when it shows the making: what we tried, what broke,
what we learned. Before drafting, collect:

- **The goal**, in the reader's terms. Why should a player or fellow dev care?
- **The starting point and the result**, with real numbers if there are any.
  Every number must come from the work itself (a score, a benchmark, a test
  run). Never round in our favour or invent a figure to make a sentence land.
- **How we went about it.** The method is usually the most reusable part.
- **What didn't work.** Failures are content, not something to hide. The
  studio's devlog guidance: honest posts about what broke outperform hype.
- **What's next.** One concrete next step, not a roadmap.

Sources: this conversation, `git log` of the project, its README and docs, the
game-dev vault (`game-dev-vault/Marketing/Devlogs.md`). If a fact isn't in a
source, ask instead of guessing.

## 2. Keep private things private

The post is public the moment it ships. Before writing, check and leave out:

- **People.** No names of the user, testers or collaborators unless they asked
  to be named. Write "our tester", "we".
- **Private repos.** Check with `gh repo view <owner/repo> --json visibility`.
  Don't link a private repo; name the product instead.
- **Recordings and personal data.** Describe what was measured, never include
  images, video or data of a person.
- **Unannounced games, prices, dates, partners.** Check the game's
  `visibility`/`status` in `src/data/games.ts`; don't reveal what the
  catalogue hides.
- **Secrets.** No keys, hostnames of private services or internal URLs.

## 3. Voice

Read the existing posts in `src/data/devlog.ts` first and match them.

- First person plural: "we", "our". Plain, direct, a little dry.
- Explain every term of art the first time, in a clause: "kernel ridge
  regression, which learns a smooth curve rather than a straight line".
- Concrete over abstract: "the iris was only about 14 pixels across", not
  "resolution was limited".
- Short title in sentence case (the page sets it in capitals). The summary is
  one or two sentences: what we did, the result, and the hook.
- No hype words, no emoji, no exclamation marks. End on the lesson or the next
  step, not a sales pitch.

A shape that works for technical posts (adapt, don't force it):

1. What we are building and why it matters.
2. The target, and where we started.
3. How we measured.
4. What the measurement showed.
5. What worked, one idea per paragraph, each with its number.
6. What didn't work, and why.
7. Where it landed, and what limits it.
8. What's next, and the lessons we're keeping.

Aim for 8-15 paragraphs. Each paragraph should make one point.

## 4. The data format

Posts are hand-authored in the `authored` array in `src/data/devlog.ts`.
(`src/content/devlog.json` is written by the studio publisher; don't edit it by
hand.) The type is `DevlogPost` in `src/data/types.ts`:

```ts
{
  slug: 'chasing-infrared-eye-tracking-with-a-webcam', // lowercase kebab, unique
  title: 'Chasing infrared eye tracking with a webcam',
  date: '2026-12-19',            // ISO YYYY-MM-DD, the publish date
  summary: '…',                  // shown on the index and as the meta description
  game: 'mad-mary',              // optional: a slug from src/data/games.ts
  tags: ['accessibility', 'research'], // lowercase kebab
  visibility: 'public',          // or 'unlisted': reachable by link, not listed
  body: ['…', '…'],              // plain paragraphs
}
```

Rules for `body`:

- **Plain text only.** No Markdown, HTML, lists or links; the page renders each
  string as a `<p>` verbatim. Write lists as sentences.
- **Section headings.** An entry that starts with `## ` (e.g. `'## Why we built
it'`) renders as a section heading. With two or more headings the post gets a
  table of contents: a sticky sidebar on wide screens, a "Contents" dropdown on
  phones. Use them for posts longer than about eight paragraphs; keep headings
  short, in sentence case. Translations must keep the `## ` entries in place.
- Use typographic apostrophes and quotes (’ “ ”), as the existing posts do.
- Append the new post to the end of `authored`; the index sorts by date.

English in `devlog.ts` is the source of truth and renders in every locale.
Translations are optional overrides under `posts.<slug>.*` in the locale files
(see `docs/i18n.md`).

Use `visibility: 'unlisted'` when the user wants to share a draft by link
before it is listed.

## 5. Check it

Needs Node 22.13+ (pnpm 11). With nvm: `export PATH="$HOME/.nvm/versions/node/v24.16.0/bin:$PATH"`.

```bash
pnpm install --frozen-lockfile
pnpm run check      # typecheck + lint + format:check + tests (what CI runs)
```

Then preview with the dev server (`pnpm dev`, or a launch config through the
preview tools) and confirm:

- the post appears at the top of `/devlog` with its date, summary and tags;
- `/devlog/<slug>` renders the title, summary and every paragraph;
- no console errors.

If Prettier complains, run `pnpm format` and re-check.

## 6. Ship it

Work on a branch (`devlog/<slug>`). Commit, push and open a PR only when the
user asks. Merging to main is what publishes the post. Report the slug, the
branch, the check result, and anything you were unsure of (a claim you
couldn't source, a name you left out) so the user can review before it ships.
