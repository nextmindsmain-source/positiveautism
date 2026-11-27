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

## Admin and database (Supabase)

1. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key. Set the same two values on your host.
2. Run `supabase/setup.sql` in the Supabase SQL Editor, with your admin email in the last line.
3. In Supabase, add that user under Authentication > Users, and turn off public sign-ups.
4. Open `/admin`, sign in and press the import button once.
