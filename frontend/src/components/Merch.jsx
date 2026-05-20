import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { STREAMING, MERCH } from "../data/content";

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
          background: "rgba(245,158,11,0.10)",
          top: "10%",
          left: "5%",
        }}
      />
      <div
        className="spotlight"
        style={{
          width: 500,
          height: 500,
          background: "rgba(212,175,55,0.08)",
          bottom: "5%",
          right: "5%",
        }}
      />

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12"
        >
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="h-px w-10 bg-[color:var(--gold)]" />
              <span className="overline">The Collection</span>
            </div>
            <h2 className="font-condensed text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              Wear the <span className="font-display italic gold-text">legacy.</span>
            </h2>
            <p className="mt-5 text-white/60 max-w-md">
              Handpicked drops to carry the sound — hoodies, vinyls, tees, posters,
              and signature pieces.
            </p>
          </div>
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
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {MERCH.map((m, i) => (
            <motion.a
              key={m.name}
              href={STREAMING.etsy}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`merch-card-${i}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.07 }}
              className="glass rounded-xl overflow-hidden group hover-lift block"
            >
              <div
                className="relative aspect-[3/4] overflow-hidden"
                style={{ backgroundColor: m.bg || "#0a0a0a" }}
              >
                <img
                  src={m.img}
                  alt={m.name}
                  className={`w-full h-full transition-transform duration-1000 group-hover:scale-110 ${
                    m.fit === "contain" ? "object-contain p-4" : "object-cover"
                  }`}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                <span className="absolute top-3 left-3 overline">{m.type}</span>
                <span className="absolute top-3 right-3 w-9 h-9 rounded-full glass-strong grid place-items-center opacity-0 group-hover:opacity-100 transition-all">
                  <ArrowUpRight size={14} />
                </span>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="font-display text-base sm:text-lg truncate">{m.name}</p>
                  <p className="gold-text text-sm">{m.price}</p>
                </div>
              </div>
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-10 text-center"
        >
          <a
            href={STREAMING.etsy}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="shop-url-link"
            className="text-xs uppercase tracking-[0.22em] text-white/55 hover:text-[color:var(--gold)] transition-colors link-underline"
          >
            View full shop — minhizeeshop.etsy.com →
          </a>
        </motion.div>
      </div>
    </section>
  );
};
