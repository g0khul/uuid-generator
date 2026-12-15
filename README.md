# UUID generator

Generate UUIDs in your browser. Pick a version, get one or a thousand, copy them. Nothing is sent to a server.

**[uuid.gokhul.dev](https://uuid.gokhul.dev)**

## Features

- All the versions in use today: **v1, v3, v4, v5, v6 and v7**
- Up to **1,000 at a time**, with copy all or download as `.txt`
- Formats: lowercase or **uppercase**, with or without **hyphens**, in **`{braces}`**
- Name-based **v5 and v3** with the standard DNS, URL, OID and X.500 namespaces, or your own
- The **version digit is highlighted**, so you can tell at a glance which version a UUID is
- Click any UUID to copy it; press **R** for a new one
- Light and dark themes, and it works on phones

## Which version should I use?

| Version | What it is | Use it for |
|---|---|---|
| **v4** | 122 random bits | The default: any id that only needs to be unique |
| **v7** | Unix time in milliseconds, then random bits | Database primary keys: sorts by creation time and indexes well |
| **v5** | SHA-1 hash of a namespace and a name | The same id every time for the same input, like an id for a URL |
| **v3** | MD5 hash of a namespace and a name | Like v5, for systems that already use v3 |
| **v1** | Timestamp, clock sequence and node id | Older systems that expect v1 |
| **v6** | v1 with the timestamp reordered so it sorts | Systems moving from v1 that need sortable ids |

The versions are defined in [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562). This tool's v1 and v6 use a random node id, not your MAC address.

## Privacy

Every UUID is generated in your browser using its cryptographic random number generator. The page makes two outside requests, neither of which includes your UUIDs:

- `api.github.com`, for the star count in the header
- `gokhul.dev/badge.js`, for the "built by" card in the footer

## Run it locally

Requires [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/g0khul/uuid-generator.git
cd uuid-generator
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the static site into `out/` |
| `npm run lint` | Checks the code with ESLint |
| `npx tsc --noEmit` | Type-checks |

## Built with

- [Next.js](https://nextjs.org) 16, exported as a static site
- [TypeScript](https://www.typescriptlang.org) and [Tailwind CSS](https://tailwindcss.com) 4
- [`uuid`](https://github.com/uuidjs/uuid) for generating ids
- [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) and [Martian Mono](https://fonts.google.com/specimen/Martian+Mono), bundled at build time

## Project structure

```
src/
  app/
    layout.tsx     page shell, SEO metadata, fonts, footer
    page.tsx       title, header buttons, structured data
    generator.tsx  the generator
    github.tsx     GitHub link with the star count
    theme.tsx      light/dark toggle
    globals.css    colours, themes, the ticket
    robots.ts, sitemap.ts
    icon.svg, favicon.ico, apple-icon.png
  lib/
    uuid.ts        versions, generation and formatting
    site.ts        domain, title, description and repo
```

## Deploy

`npm run build` writes a plain static site to `out/`, which any static host can serve. On [Vercel](https://vercel.com), import the repo and deploy; no settings or environment variables are needed. If you deploy your own copy, change the domain in `src/lib/site.ts`.

## Contributing

Issues and pull requests are welcome. The tool deliberately does one job, so for anything bigger than a fix, open an issue first to talk it through. Before sending a pull request, make sure `npm run lint`, `npx tsc --noEmit` and `npm run build` all pass.

## Author

Built by [Gokhul](https://gokhul.dev).
