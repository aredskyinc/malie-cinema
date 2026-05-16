import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Play, Headphones, ArrowDown, Instagram, Youtube, Music2 } from "lucide-react";
import { BRAND, STREAMING } from "../data/content";
import { Waveform } from "./Waveform";

export const Hero = () => {
  const { scrollY } = useScroll();
  const yImg = useTransform(scrollY, [0, 800], [0, 140]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0.3]);

  return (
    <section
      id="home"
      data-testid="hero-section"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#050505]"
    >
      {/* Background portrait — crop to artist portion only (rightmost ~35% of mockup) */}
      <motion.div
        style={{
          y: yImg,
          opacity,
          backgroundImage: `url(${BRAND.portrait})`,
          backgroundSize: "auto 165%",
          backgroundPosition: "82% 30%",
          backgroundRepeat: "no-repeat",
        }}
        className="absolute inset-y-0 right-0 w-full lg:w-[55%]"
        aria-label="it's Malie portrait"
      />

      {/* Dark gradient overlay — left heavier for legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/92 to-[#050505]/30 lg:from-[#050505] lg:via-[#050505]/70 lg:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/40" />

      {/* Ambient spotlights */}
      <div
        className="spotlight"
        style={{
          width: 500,
          height: 500,
          background: "rgba(245,158,11,0.18)",
          top: -120,
          right: -120,
        }}
      />
      <div
        className="spotlight"
        style={{
          width: 400,
          height: 400,
          background: "rgba(212,175,55,0.10)",
          bottom: -100,
          left: -80,
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 pt-36 pb-16 lg:pt-44 lg:pb-24 min-h-[100svh] flex flex-col justify-between">
        <div className="grid lg:grid-cols-12 gap-10 flex-1 items-center">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
            }}
            className="lg:col-span-7 max-w-2xl"
          >
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="flex items-center gap-4 mb-8"
            >
              <span className="h-px w-12 bg-[color:var(--gold)]" />
              <span className="overline">{BRAND.overline}</span>
            </motion.div>

            <motion.h1
              variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } }}
              data-testid="hero-headline"
              className="font-condensed text-[3.4rem] sm:text-[5rem] lg:text-[7.2rem] leading-[0.92] tracking-[-0.02em]"
            >
              <span className="block text-white">{BRAND.hero_headline_lines[0]}</span>
              <span className="block shimmer-text">{BRAND.hero_headline_lines[1]}</span>
            </motion.h1>

            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="mt-7 text-base sm:text-lg text-white/70 max-w-lg leading-relaxed"
            >
              {BRAND.short_bio}
            </motion.p>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <a href="#music" data-testid="hero-stream-now" className="btn-gold">
                <Headphones size={16} strokeWidth={2} /> Stream Now
              </a>
              <a href="#videos" data-testid="hero-watch-video" className="btn-ghost">
                <Play size={14} strokeWidth={2} /> Watch Video
              </a>
              <a href="#booking" data-testid="hero-book-artist" className="btn-ghost">
                Book Artist
              </a>
            </motion.div>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="mt-12 flex items-center gap-6"
            >
              <span className="overline opacity-70">Tagline</span>
              <span className="font-display italic text-white/90 text-lg sm:text-xl">
                {BRAND.tagline}
              </span>
            </motion.div>
          </motion.div>

          <div className="lg:col-span-5 hidden lg:block" />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-8 pt-12">
          <div className="flex items-center gap-5">
            <Waveform bars={36} className="h-7" />
            <span className="overline opacity-70">Now Playing — Head in the Sky</span>
          </div>

          <div className="flex items-center gap-5">
            <a
              href={STREAMING.spotify}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="hero-social-spotify"
              className="w-11 h-11 grid place-items-center rounded-full border border-white/15 hover:border-[color:var(--gold)] hover:text-[color:var(--gold)] transition-colors"
              aria-label="Spotify"
            >
              <Music2 size={16} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="hero-social-instagram"
              className="w-11 h-11 grid place-items-center rounded-full border border-white/15 hover:border-[color:var(--gold)] hover:text-[color:var(--gold)] transition-colors"
              aria-label="Instagram"
            >
              <Instagram size={16} />
            </a>
            <a
              href={STREAMING.youtubeMusic}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="hero-social-youtube"
              className="w-11 h-11 grid place-items-center rounded-full border border-white/15 hover:border-[color:var(--gold)] hover:text-[color:var(--gold)] transition-colors"
              aria-label="YouTube"
            >
              <Youtube size={16} />
            </a>
          </div>

          <a
            href="#videos"
            data-testid="hero-scroll-indicator"
            className="hidden md:flex flex-col items-center gap-2 text-white/60 hover:text-white"
          >
            <span className="overline">Scroll</span>
            <ArrowDown size={16} className="float" />
          </a>
        </div>
      </div>
    </section>
  );
};
