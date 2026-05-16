import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { MERCH, STREAMING } from "../data/content";

export const Merch = () => {
  return (
    <section
      id="merch"
      data-testid="merch-section"
      className="relative py-24 sm:py-32 lg:py-40 bg-[#050505]"
    >
      <div
        className="spotlight"
        style={{
          width: 500,
          height: 500,
          background: "rgba(245,158,11,0.10)",
          bottom: "10%",
          left: "10%",
        }}
      />
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12"
        >
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="h-px w-10 bg-[color:var(--gold)]" />
              <span className="overline">Collection</span>
            </div>
            <h2 className="font-condensed text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              Wear the <span className="font-display italic gold-text">legacy.</span>
            </h2>
          </div>
          <a
            href={STREAMING.etsy}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="shop-collection-cta"
            className="btn-gold"
          >
            Shop Collection <ArrowUpRight size={14} />
          </a>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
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
              className="glass rounded-xl overflow-hidden group hover-lift"
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <img src={m.img} alt={m.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 overline">{m.type}</span>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="font-display text-base sm:text-lg truncate">{m.name}</p>
                  <p className="gold-text text-sm">{m.price}</p>
                </div>
                <ArrowUpRight size={16} className="text-white/40 group-hover:text-[color:var(--gold)] transition-colors" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};
