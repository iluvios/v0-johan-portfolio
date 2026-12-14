# A.S. Johan and Energy Media

One Next.js application serves [A.S. Johan](https://asjohan.com/) and [Energy Media](https://energymedia.com.co/). Each domain has its own navigation, project selection, search metadata, sharing images and sitemap. The language switch saves the visitor’s English or Spanish preference.

## Local development

Use Node 22 and the pinned pnpm version. The public pages run without credentials using the published portfolio snapshot.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm run dev
```

- [A.S. Johan](http://localhost:3000/?site=asjohan) includes the ranked project catalog, project details, notes, CV and contact.
- [Energy Media](http://localhost:3000/?site=energymedia) opens the interactive 3D tour. Its menu links to the [full overview](http://localhost:3000/v1?site=energymedia). Existing links to the tour at `/v2` still work.
- The site switch works on localhost and Vercel preview URLs and persists in a cookie. Public domains select the brand by hostname.

## Updating the sites

Portfolio copy lives in `lib/asjohan/`, `lib/portfolio.ts` and `lib/i18n.ts`. Use the original images for projects. [The catalog reader](lib/asjohan/public-projects.ts) respects project visibility.

Energy Media’s public English and Spanish copy lives in [docs/energy-media/copy](docs/energy-media/copy). The [offer](docs/energy-media/copy/offer.json) controls the monthly fee and the website commitment. [The tour](docs/energy-media/copy/cinema.json) provides the headlines and interaction labels.

[Three.js](components/agency/cinema/) renders the [C++ models](scripts/energy-3d/). The compiled WebAssembly module and phone, tablet and landscape stills are in [public/brand/energy/cinema](public/brand/energy/cinema). Running the site needs no C++ compiler. When changing the meshes, set `ZIG` to Zig 0.14.1 or `CXX` to Clang++ with a WebAssembly linker, then run `pnpm run build:energy-3d`. Generate stills with `pnpm run stills:energy-3d` after setting `ENERGY_GL` to an isolated installation of `node-gles-webgl2@0.5.2`.

Run `corepack pnpm run build:energy-share` after changing the home, tour or industry photos. Include the [prepared JPEGs](docs/energy-media/assets/share) with the release so the server can render localized social cards without native image processing.

## Release checks

```sh
corepack pnpm run check:energy-3d
corepack pnpm run typecheck
corepack pnpm run build
```

Production follows `main` in the [shared Vercel project](https://vercel.com/energymedia/johan-portfolio). Verify both homepages, both sitemaps, their social cards, the portfolio catalog and the agency plan on desktop and mobile. Keep secrets, unpublished pricing scenarios, private project materials and local data out of release commits.
