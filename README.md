# Positive Autism website

React, Vite, Tailwind CSS, GSAP, Three.js (React Three Fiber) and React Bits.

    npm install
    npm run dev      # local preview
    npm run build    # production files in dist/

Where things live
- `src/site/` pages and sections. `Film.jsx` is the scroll film, `HeroDepth.jsx` the 3D layer.
- `src/components/` React Bits components.
- `src/data/index.json` article list, `public/data/story/` article text (imported from positiveautism.org).
- `public/media/` the opening film, `public/img/` pictures.

The host must send unknown paths to `index.html` so `/story/...` links work.
