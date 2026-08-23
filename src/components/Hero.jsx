import { useState, useEffect, useCallback } from 'react';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1200&q=80',
    tag: 'New Collection',
    title: 'Silaara\nCollection',
    sub: 'Timeless jewellery crafted for every moment.',
  },
  {
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200&q=80',
    tag: 'Trending Now',
    title: 'Crystal\nBlooms',
    sub: 'Delicate pieces that bloom with elegance.',
  },
  {
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200&q=80',
    tag: 'Wedding Season',
    title: 'Bridal\nEssentials',
    sub: 'Wear the gold that tells your story.',
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  const goTo = useCallback((idx) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 300);
  }, [animating]);

  const prev = () => goTo((current - 1 + SLIDES.length) % SLIDES.length);
  const next = useCallback(() => goTo((current + 1) % SLIDES.length), [current, goTo]);

  // Auto-play every 4s
  useEffect(() => {
    const t = setInterval(next, 4000);
    return () => clearInterval(t);
  }, [next]);

  const slide = SLIDES[current];

  return (
    <section className="relative w-full h-[88vh] overflow-hidden bg-black">
      {/* Slide image */}
      <img
        key={current}
        src={slide.image}
        alt={slide.title}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${animating ? 'opacity-0' : 'opacity-100'}`}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />

      {/* Text content */}
      <div className={`absolute inset-0 flex items-center transition-all duration-500 ${animating ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}`}>
        <div className="max-w-7xl mx-auto px-8 w-full">
          <p className="text-[#f0c040] text-xs tracking-[0.3em] uppercase mb-3 font-medium">
            {slide.tag}
          </p>
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-white leading-tight mb-4 whitespace-pre-line">
            {slide.title}
          </h1>
          <p className="text-gray-300 text-base md:text-lg mb-2 flex items-center gap-2">
            <span>🌤</span> 30°C Mostly cloudy
          </p>
          <p className="text-gray-200 text-base md:text-lg mb-8 max-w-md">{slide.sub}</p>
          <a
            href="#products"
            className="inline-block bg-[#b8860b] hover:bg-[#9a7209] text-white font-semibold px-8 py-3 rounded-full transition-colors shadow-lg"
          >
            Shop Now
          </a>
        </div>
      </div>

      {/* Prev / Next arrows */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center text-white transition"
        aria-label="Previous"
      >
        ‹
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center text-white transition"
        aria-label="Next"
      >
        ›
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`rounded-full transition-all duration-300 ${i === current ? 'w-6 h-2 bg-[#b8860b]' : 'w-2 h-2 bg-white/50 hover:bg-white/80'}`}
          />
        ))}
      </div>
    </section>
  );
}
