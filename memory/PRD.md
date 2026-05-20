# PRD — it's Malie Cinematic Artist Landing Page

## Problem Statement
Build a fully responsive, ultra-premium cinematic music artist landing page for the brand "it's Malie." Fusion of luxury fashion, Apple-level UI minimalism, Spotify editorial design, and cinematic storytelling. Dark luxury aesthetic with soft gold/white accents inspired by the brand logo. Reference mockup uses condensed display serif headlines, edge-bleed sunset portrait, and warm amber glow.

## User Personas
- **Artist & Management** — present brand identity, drive bookings, build mailing list.
- **Fans / Listeners** — discover music, stream, watch videos, buy merch, RSVP events.
- **Press / Brand Partners** — find press contact + booking inquiries.

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async). Pydantic v2 models. Two collections: `bookings`, `newsletter`. Endpoints prefixed `/api`.
- **Frontend**: React 19, Tailwind, Framer Motion, sonner toasts, axios. Modular `components/*` and `data/content.js` for editable content.
- **Design tokens**: charcoal `#050505`, gold `#D4AF37`, amber `#F59E0B`. Fonts: Bodoni Moda + Anton (display) + Manrope (body).

## Core Requirements (Static)
- Sticky transparent → glassmorphism navbar with 8 links + "Book Artist" CTA.
- Cinematic hero with bake-cropped portrait (background-image crop to artist only).
- Featured Visuals (YouTube embeds + carousel thumbnails).
- Editorial About with glassmorphism stat cards + timeline.
- Music player (HTMLAudioElement) + streaming platform links + track cards.
- Masonry gallery with lightbox.
- Merch storefront linking to Etsy.
- Booking form (POST /api/bookings).
- Community newsletter + testimonials carousel + upcoming events.
- Footer with newsletter + social + nav.

## Implemented (2026-05-16)
- All 10 sections built and wired.
- Backend `/api/bookings` (POST/GET) + `/api/newsletter` (POST/GET, idempotent).
- All interactive elements have `data-testid`.
- Testing agent: 7/7 backend tests pass; frontend Playwright suite passes end-to-end (hero, navbar, booking, newsletter, gallery lightbox, YouTube iframe, mobile menu, glassmorphism scroll).
- Hero portrait correctly cropped via `background-size/position` to show only artist (uploaded asset contains baked mockup text).

## Deferred / Placeholder
- **Real MP3s** — currently using Pixabay demo audio (user to swap into `data/content.js`).
- **Real YouTube video IDs** for Featured Visuals (user provided one; others are placeholders).
- **Spotify / SoundCloud** point to search pages until artist URLs provided.

## Backlog (P0/P1/P2)
- P1: Admin dashboard to view bookings + export newsletter subscribers (CSV).
- P1: Replace demo audio + YouTube IDs with real assets when provided.
- P2: SEO meta tags + OpenGraph + sitemap.xml + structured data (MusicGroup).
- P2: Press kit downloadable PDF.
- P2: Ticket purchase integration (Eventbrite / Dice) on Upcoming Events.

## Next Tasks
- Swap demo audio & YouTube IDs when user provides files.
- Add an admin route `/admin/bookings` with simple auth if requested.
