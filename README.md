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

The [Git Cheat Sheet](app/tools/git-cheat-sheet/reference.mjs) at `/tools/git-cheat-sheet` includes the command reference, workflows, and undo guide from `Git-Cheat-Sheet.html`. The [Docker Cheat Sheet](app/tools/docker-cheat-sheet/reference.mjs) at `/tools/docker-cheat-sheet` includes the 90 Bash examples, nine sections, warnings, and documentation links from `Docker-Cheat-Sheet.html`.

Both sheets share [search, editing, copy, and print controls](app/tools/_components/cheat-sheet). Flagged commands open for review before copying. Commands are never executed. Each sheet stores its favorites and display preferences separately in the browser. Edited examples and checklist progress last until reload.

For the original five-tool Leaf++ catalog, the app adds any missing `git-cheat-sheet` and `docker-cheat-sheet` entries from `content/Pages/tools.json`. The Tools index and each page using a bundled entry report `static-fallback`. To manage either sheet in Leaf++, append its matching child to the current `/tools` document. Live entries take precedence, including `isActive: false` to hide a sheet. Empty, partial, and inactive catalogs are left intact.

Article HTML is trusted publisher content, as in the original Razor application. Only allow trusted editors to publish it.

## Vercel

Import this directory as a Next.js project. Default build and output settings work; add the above environment variables if overriding defaults. Local fallback JSON and HTML are imported through the server's filesystem and included by Next.js output tracing. No .NET runtime or database connection is required. This repository does not deploy automatically by itself.

Pages expose `<meta name="leaf-status" content="Leaf++">` when all content used by the page comes from Leaf++. The value is `static-fallback` when any content (including the sidebar or related articles) uses bundled files, or when Leaf++ is disabled.
