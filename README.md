# DeepRadha Tea website

A responsive showcase website for **DeepRadha Tea** by Three Leaves Tea Company, Siliguri.
It's plain HTML, CSS and JavaScript, so you don't need a build step.

## Features

- Animated sunrise hero over the Himalayas, all drawn in code: snow-capped far peaks, hills, a tea garden, drifting clouds, mist, birds and floating light motes
- Parallax depth on scroll and mouse movement
- Animations pause when the tab is hidden or the hero is scrolled away, and stop for visitors who have "reduce motion" turned on
- Sticky header with a mobile menu
- Sections: Home, About, Our Teas (with a brewing guide), Gallery (with a lightbox), Reviews, FAQ, Contact
- Footer with your footer banner, social links and contact details
- SEO basics: title, meta description, Open Graph tags and alt text on every image

## Folder structure

```
.
├── index.html
├── assets/
│   ├── css/style.css
│   ├── js/main.js
│   └── images/
│       ├── sks-logo.png                  header logo (transparent); the hero uses a code-built wordmark
│       ├── logo-helpline.png, logo-fssai.png, logo-clean-green.svg, logo-make-in-india.png
│       │                                 logos cut from the pack artwork, used in the yellow footer strip
│       ├── deepradha-gold-poster.jpg     Gold product, gallery, social share image
│       ├── deepradha-premium-poster.jpg  Premium product, gallery
│       ├── deepradha-pack-range.jpg      "Family & Wholesale Packs" card
│       ├── raw-tea-bush.jpg, raw-tea-leaves.jpg, raw-loose-leaf.jpg, raw-masala-chai.jpg
│       │                                 gallery raw-tea photos (public domain / CC0, no credit needed)
│       ├── tea-garden-1920.jpg            Reviews banner (desktop)
│       └── tea-garden-1280.jpg            Reviews banner (phones)
├── README.md
└── .gitignore
```

## Run locally

Open `index.html` in a browser. To serve it locally instead (recommended, so the `<dialog>` lightbox and fonts behave exactly as they will online):

```bash
npx serve .
# or
python -m http.server 8000
```

## Publish on GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
3. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

## Before you go live

These items are marked with `TODO` or "Placeholder" in the code:

- [ ] **Email**: `threeleaves2020@gmail.com` was read from the footer banner. Please confirm it's correct (it appears in Contact and in the yellow footer strip).
- [ ] **FSSAI licence number**: `12821006000106` was read from a blurry image. Check it against your licence certificate.
- [ ] **Social links**: replace each `href="#"` in the footer with your real Facebook, Instagram and YouTube links (WhatsApp is done).
- [ ] **Domain**: replace `https://www.example.com/` in the `canonical` and `og:` tags in `index.html` with your real domain.
- [ ] **Hours**: confirm the business hours in the Contact section.

## Customising

- **Colours and fonts** are defined as variables at the top of `assets/css/style.css`.
- **Landscape shapes** are generated in `assets/js/main.js` (`builders`). Change a ridge's seed number to get a different mountain line.
- **Animation speeds** for clouds, mist and motes are set in the CSS (`.c1` to `.c5`, `.mist`, `.mote`).

## Reviews banner photo

The tea garden photo behind the reviews is a public-domain (CC0) image of a tea garden in Dibrugarh, Assam,
from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Beautiful_Tea_Garden_of_Dibrugarh,Assam.jpg).
No credit is required. To use your own photo instead, save it over `tea-garden-1920.jpg` and `tea-garden-1280.jpg`.

## Image tips

Keep file names the same when replacing images, or update the paths in `index.html`.
Recommended sizes: photos about 1600 px on the longest side, saved as JPG or WebP at 75–80% quality.
