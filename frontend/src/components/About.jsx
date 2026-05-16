import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BRAND, STATS, TIMELINE } from "../data/content";

export const About = () => {
  return (
    <section
      id="about"
      data-testid="about-section"
      className="relative py-24 sm:py-32 lg:py-40 bg-[#050505]"
    >
      <div
        className="spotlight"
        style={{
          width: 600,
          height: 600,
          background: "rgba(245,158,11,0.08)",
          top: "10%",
          left: "-200px",
        }}
      />

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative"
        >
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10">
            <img
              src={BRAND.portrait}
              alt="it's Malie"
              className="w-full h-full object-cover grayscale contrast-110 hover:grayscale-0 transition-all duration-1000"
              style={{ filter: "grayscale(60%) sepia(15%) brightness(0.95)" }}
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-6 -right-4 sm:-right-8 glass rounded-2xl px-6 py-4">
            <p className="overline mb-1">Est.</p>
            <p className="font-display text-3xl gold-text">2018</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <div className="flex items-center gap-4 mb-5">
            <span className="h-px w-10 bg-[color:var(--gold)]" />
            <span className="overline">The Story</span>
          </div>
          <h2 className="font-condensed text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
            An artist
            <br />
            <span className="font-display italic text-white/90">rooted in </span>
            <span className="gold-text">purpose.</span>
          </h2>

          <div className="mt-8 space-y-5 text-white/70 text-base sm:text-lg leading-relaxed max-w-2xl">
            <p>
              From the corners of underground scenes to international stages, it&apos;s Malie has carved a sound that bridges devotion and rebellion — a soulful resonance that refuses to fade.
            </p>
            <p>
              His work is a tapestry of faith, freedom, and unfiltered storytelling. Every record is built like a sermon and felt like a heartbeat — pulling listeners deeper into the moments that shape culture.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                data-testid={`stat-${s.label.toLowerCase()}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="glass rounded-xl px-5 py-5 hover-lift"
              >
                <p className="font-display text-3xl sm:text-4xl gold-text">{s.value}</p>
                <p className="overline mt-2 opacity-70">{s.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12">
            <p className="overline mb-5">Timeline</p>
            <ol className="space-y-4">
              {TIMELINE.map((t, i) => (
                <motion.li
                  key={t.year}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="grid grid-cols-[80px_1fr] gap-4 border-b border-white/5 pb-4"
                >
                  <span className="font-display text-xl gold-text">{t.year}</span>
                  <div>
                    <p className="font-medium text-white/90">{t.title}</p>
                    <p className="text-sm text-white/55 mt-1">{t.body}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>

          <a
            href="#contact"
            data-testid="about-read-full-story"
            className="mt-10 inline-flex items-center gap-3 group"
          >
            <span className="overline">Read Full Story</span>
            <span className="w-12 h-12 rounded-full border border-white/20 grid place-items-center transition-all group-hover:border-[color:var(--gold)] group-hover:text-[color:var(--gold)] group-hover:translate-x-1">
              <ArrowRight size={16} />
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
};
