# Professional profile — Next.js / React

Port of `Profile-Professional/ProfilePage.Web`, preserving its CSS, portrait, nine home sections, sidebar, blog listing, article bodies, and related articles. Uses the Next.js App Router and React server components; sidebar scroll highlighting runs in a client component.

Requires Node.js 20.9 or later.

```sh
npm install
npm run dev
```

Open http://localhost:3000. For production, run `npm run build` then `npm start`. `npm test` checks content ordering, activation, local article rendering, missing/inactive articles, and CMS fallback behavior.

## Content

Leaf++ is enabled by default with the original hosted endpoint and project from `leafplus.settings.json`. Copy `.env.example` to `.env.local` to override configuration. Set `LEAFPLUS_ENABLED=false` for local-only development. Other settings are `LEAFPLUS_BASE_URL`, `LEAFPLUS_PROJECT`, and `LEAFPLUS_TIMEOUT_SECONDS` (default 3).

Content requests run on the server without caching, so CMS edits appear on refresh without rebuilding. The app reads `/home`, `/home/{section-id}`, `/shared/sidebar`, `/tools`, and `/articles/{slug}` under `/api/projects/{project}/content`, plus `/collection?prefix=/articles`. No CMS writes are performed.

Bundled snapshots live in `content/`. Individual failed section requests fall back independently. Article failures use bundled JSON and HTML, while a successful empty collection stays empty and remote missing/inactive articles return 404. Related article failures preserve a loaded remote body. Active siblings render by ascending `sortKey`; inactive parents hide descendants. Missing legacy `isActive` flags default to true, matching the source application. The root `/home` controls the browser title, with `Senior Software Engineer` as fallback.

The optional `description` on `/home/contact` appears between the heading and button. Clear it to hide the paragraph. If the field is missing, compare the current document with `leafplus-contact.import.json` before importing it into `JeremyZoerman.dev`. Use **Import / export project** with **Overwrite existing paths** and verify the preview shows only one overwrite. Once the field exists, edit it directly in Leaf++.

The Leaf++ `/tools` document manages the sidebar entry, Tools index, tool titles and summaries, and Randomizer examples. Its bundled copy is `content/Pages/tools.json`. Order and activation apply to the catalog, sidebar link, cards, and examples. Inactive tools return 404 at their existing URLs. Tool routes, controls, privacy notices, and browser-side processing are implemented in the app.

The Git Cheat Sheet at `/tools/git-cheat-sheet` includes the command reference, workflows, and undo guide from `Git-Cheat-Sheet.html`. Its data lives in [reference.mjs](app/tools/git-cheat-sheet/reference.mjs). Commands are never executed. Favorites and display preferences use browser storage, while edited examples and checklist progress last until reload.

For the original five-tool Leaf++ catalog, the app adds just the bundled `git-cheat-sheet` entry and preserves the other live entries. The Tools index and Git page report `static-fallback` while using this entry. To manage it in Leaf++, append the matching child from `content/Pages/tools.json` to the current `/tools` document. Set its `isActive` to `false` to hide it. Empty and inactive catalogs stay empty or inactive.

Article HTML is trusted publisher content, as in the original Razor application. Only allow trusted editors to publish it.

## Vercel

Import this directory as a Next.js project. Default build and output settings work; add the above environment variables if overriding defaults. Local fallback JSON and HTML are imported through the server's filesystem and included by Next.js output tracing. No .NET runtime or database connection is required. This repository does not deploy automatically by itself.

Pages expose `<meta name="leaf-status" content="Leaf++">` when all content used by the page comes from Leaf++. The value is `static-fallback` when any content (including the sidebar or related articles) uses bundled files, or when Leaf++ is disabled.
