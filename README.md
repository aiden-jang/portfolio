# Aiden Jang’s portfolio

Software engineering experience, personal products and open-source contributions,
with an interactive 3D garage. Built with React, TypeScript and Three.js.

**[Visit aidenjang.com](https://www.aidenjang.com/)**

![Aiden Jang’s portfolio with the Corvette in the After Hours showroom](public/og-corvette-after-hours.png)

## Explore

- [Request batching](https://www.aidenjang.com/cases/request-batching/) shows how I cut about 120 API requests to one when opening a large ad slot.
- [Projects](https://www.aidenjang.com/#projects) and [engineering work](https://www.aidenjang.com/#engineering) open inside Signal.
- [Agent view](https://www.aidenjang.com/work/#agent) provides a copyable Markdown profile built from the same roles and case studies.
- In the [creative studio](https://www.aidenjang.com/work/studio/), plant a note, draw for Bean or save a postcard.
- At the [dinner table](https://www.aidenjang.com/work/dinner/), pick a place, split a check and save a favorite.

In the garage, pick a car, change the paint and lighting, then share the setup.
Try raising the Miata’s headlights. The site supports keyboard navigation and
reduced motion, and the work stays accessible if the 3D scene fails to load.

## Run locally

Use Node.js 22.22.2 or newer in the Node 22 line. No environment variables are required.

```sh
npm ci
npm run dev
```

Vite prints the local URL. Run `npm run verify` for automated checks and a
production build. See [Quality checks](docs/quality.md) for browser setup,
`npm run test:browser` and [deployment checks](docs/quality.md#deployment-and-search-updates).

## Project notes

- [Architecture](docs/architecture.md) and [repository conventions](CONVENTIONS.md)
- [Project interactions](docs/project-interactions.md) and [analytics and URL privacy](docs/analytics.md)

## Licenses and credits

The [MIT license](LICENSE) covers the source code. Third-party assets retain
their own licenses. See the [car model credits and licenses](docs/model-licenses.md)
and the font licenses for [Geist](public/fonts/Geist-LICENSE.txt) and
[Geist Mono](public/fonts/Geist-Mono-LICENSE.txt). Car credits also appear in Contact.
