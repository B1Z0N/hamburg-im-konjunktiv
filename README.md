# Hamburg im Konjunktiv

An interactive 3D atlas of Hamburg and its unrealised architectural proposals.

## Development

Requires Node.js and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Open the URL printed by Vite. The build generates `dist/` for static hosting and a standalone `Hamburg.html` for offline use.

- `src/`: city, models, controls and translations
- `public/data/`: prepared geodata and images
- `npm run pack:offline`: package the offline build (Python 3)

[MIT License](LICENSE.md) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Data preparation](docs/Geodaten.md)
