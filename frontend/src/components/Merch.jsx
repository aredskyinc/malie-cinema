import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { STREAMING } from "../data/content";

export const Merch = () => {
  return (
    <section
      id="merch"
      data-testid="merch-section"
      className="relative py-24 sm:py-32 lg:py-40 bg-[#050505] overflow-hidden"
    >
      <div
        className="spotlight"
        style={{
          width: 600,
          height: 600,
          background: "rgba(245,158,11,0.12)",
          top: "20%",
          left: "10%",
        }}
      />
      <div
        className="spotlight"
        style={{
          width: 500,
          height: 500,
          background: "rgba(212,175,55,0.10)",
          bottom: "10%",
          right: "5%",
        }}
      />

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative glass-strong rounded-3xl px-6 sm:px-12 lg:px-20 py-16 sm:py-20 lg:py-28 text-center overflow-hidden"
        >
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="h-px w-10 bg-[color:var(--gold)]" />
            <span className="overline">The Collection</span>
            <span className="h-px w-10 bg-[color:var(--gold)]" />
          </div>

          <h2 className="font-condensed text-5xl sm:text-6xl lg:text-8xl leading-[0.95]">
            Wear the <span className="font-display italic gold-text">legacy.</span>
          </h2>

          <p className="mt-6 max-w-2xl mx-auto text-white/65 text-base sm:text-lg leading-relaxed">
            Hoodies, vinyls, tees, posters, and signature pieces — handpicked to carry the
            sound. Every drop is crafted to outlast the season.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href={STREAMING.etsy}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="shop-collection-cta"
              className="btn-gold"
            >
              <ShoppingBag size={16} strokeWidth={2} />
              Shop the Collection
              <ArrowUpRight size={14} />
            </a>
            <a
              href={STREAMING.etsy}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="shop-url-link"
              className="text-xs uppercase tracking-[0.22em] text-white/55 hover:text-[color:var(--gold)] transition-colors link-underline"
            >
              minhizeeshop.etsy.com
            </a>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs uppercase tracking-[0.22em] text-white/40">
            <span>Hoodies</span>
            <span className="text-[color:var(--gold)]">·</span>
            <span>Vinyls</span>
            <span className="text-[color:var(--gold)]">·</span>
            <span>T-Shirts</span>
            <span className="text-[color:var(--gold)]">·</span>
            <span>Posters</span>
            <span className="text-[color:var(--gold)]">·</span>
            <span>Caps</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
