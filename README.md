# Personal-Portfolio

## Run it
```sh
npm install
npm run dev        # http://localhost:4321, updates as you save
```

## Where to put things
| You have… | Put it in… |
|---|---|
| Reference / inspiration images | `design/references/` (never published) |
| Ideas for sections and features | `design/ideas/sections.md`, `design/ideas/functionality.md` |
| Photos for the site | `src/assets/images/projects/`, `about/`, `elsewhere/` |
| Image for the Seasons of East Van card | `src/assets/images/elsewhere/seasons-of-east-van.jpg` |
| A portfolio piece | a new `.md` file in `src/content/projects/` |
| Your Substack address, name, tagline | `src/config/site.ts` |
| Colours, fonts, spacing, animation timing | `src/styles/tokens.css` |

## How the links work
- **Substack:** set `links.substack` in `src/config/site.ts`. The latest posts are pulled from its RSS feed every time
  the site builds. The deploy workflow also rebuilds daily, so new posts show up on their own.
- **Seasons of East Van:** a featured card on the homepage, plus a nav and footer link.

## Deploy (GitHub Pages, mikecldi.ca)
Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages, and it also rebuilds
every morning so new Substack posts appear. `public/CNAME` holds the domain; DNS for mikecldi.ca is on Cloudflare and
points at GitHub Pages, the same way as atomicsimulations.ca.
To redeploy without a code change: Actions → Deploy to GitHub Pages → Run workflow.
