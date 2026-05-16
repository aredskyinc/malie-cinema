import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY } from "../data/content";

export const Gallery = () => {
  const [idx, setIdx] = useState(null);

  const close = () => setIdx(null);
  const prev = () => setIdx((i) => (i === 0 ? GALLERY.length - 1 : i - 1));
  const next = () => setIdx((i) => (i === GALLERY.length - 1 ? 0 : i + 1));

  return (
    <section
      id="gallery"
      data-testid="gallery-section"
      className="relative py-24 sm:py-32 lg:py-40 bg-[#050505]"
    >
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
              <span className="overline">Editorial Gallery</span>
            </div>
            <h2 className="font-condensed text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              Behind <span className="font-display italic gold-text">the lens.</span>
            </h2>
          </div>
          <p className="text-white/55 max-w-md">
            A curated reel of stage moments, editorial portraits, and unfiltered life on the road.
          </p>
        </motion.div>

        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [column-fill:_balance]">
          {GALLERY.map((src, i) => (
            <motion.button
              key={src}
              data-testid={`gallery-item-${i}`}
              onClick={() => setIdx(i)}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: (i % 4) * 0.08 }}
              className={`group mb-4 break-inside-avoid overflow-hidden rounded-xl border border-white/10 block w-full ${
                i % 5 === 0 ? "aspect-[3/4]" : i % 3 === 0 ? "aspect-square" : "aspect-[4/5]"
              }`}
            >
              <img
                src={src}
                alt={`Gallery ${i + 1}`}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                loading="lazy"
              />
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {idx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-testid="gallery-lightbox"
            className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md grid place-items-center p-6"
            onClick={close}
          >
            <button
              onClick={close}
              data-testid="lightbox-close"
              className="absolute top-6 right-6 w-12 h-12 rounded-full border border-white/15 grid place-items-center hover:text-[color:var(--gold)] hover:border-[color:var(--gold)]"
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              data-testid="lightbox-prev"
              className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-white/15 grid place-items-center hover:text-[color:var(--gold)]"
              aria-label="Previous"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              data-testid="lightbox-next"
              className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-white/15 grid place-items-center hover:text-[color:var(--gold)]"
              aria-label="Next"
            >
              <ChevronRight size={18} />
            </button>
            <motion.img
              key={idx}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              src={GALLERY[idx]}
              alt="preview"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
