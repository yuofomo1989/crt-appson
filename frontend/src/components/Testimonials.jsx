"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import testimonialsDb from "@/data/testimonials_db.json";

const openModal = (title = "Book a Free Consultation") => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("openConsultationModal", { detail: { title } }));
  }
};

const badgePalette = [
  "bg-emerald-50 text-emerald-600 border-emerald-200",
  "bg-blue-50 text-blue-600 border-blue-200",
  "bg-purple-50 text-purple-600 border-purple-200",
  "bg-amber-50 text-amber-600 border-amber-200"
];

const badgeLabels = ["Promotion", "Verified Review", "Salary Hike", "Alumni Success", "Career Shift"];

const defaultTestimonials = (testimonialsDb && testimonialsDb.length > 0 ? testimonialsDb : []).slice(0, 15).map((t, i) => ({
  name: t.name,
  role: t.role,
  location: "United States",
  cert: t.role.toLowerCase().includes("pmp") ? "PMP® Certified" : (t.role.toLowerCase().includes("itil") ? "ITIL® 4 Certified" : "Certified Professional"),
  quote: t.content,
  rating: t.rating || 5,
  badge: badgeLabels[i % badgeLabels.length],
  badgeColor: badgePalette[i % badgePalette.length]
}));

export default function Testimonials({ siteSettings = {} }) {
  const displayTestimonials = siteSettings.testimonials && siteSettings.testimonials.length > 0
    ? siteSettings.testimonials
    : defaultTestimonials;

  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);
  const scrollRef = React.useRef(null);
  const isCarousel = displayTestimonials.length > 3;

  const handleMobileScroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = el.clientWidth + 16;
    if (direction === "right") {
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 12) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    } else {
      if (el.scrollLeft <= 12) {
        el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      } else {
        el.scrollBy({ left: -step, behavior: "smooth" });
      }
    }
  };

  React.useEffect(() => {
    if (!isCarousel || isHovered) return;
    const interval = setInterval(() => {
      if (typeof window !== "undefined" && window.innerWidth < 640) {
        const el = scrollRef.current;
        if (el && el.scrollWidth > el.clientWidth + 5) {
          const step = el.clientWidth + 16;
          if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 12) {
            el.scrollTo({ left: 0, behavior: "smooth" });
          } else {
            el.scrollBy({ left: step, behavior: "smooth" });
          }
          return;
        }
      }
      setCurrentIndex((prev) => (prev + 1) % displayTestimonials.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [isCarousel, isHovered, displayTestimonials.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % displayTestimonials.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + displayTestimonials.length) % displayTestimonials.length);
  };

  // Get 3 visible items starting from currentIndex
  const visibleTestimonials = isCarousel
    ? [
        displayTestimonials[currentIndex % displayTestimonials.length],
        displayTestimonials[(currentIndex + 1) % displayTestimonials.length],
        displayTestimonials[(currentIndex + 2) % displayTestimonials.length]
      ]
    : displayTestimonials;

  return (
    <section className="py-6 md:py-8 bg-transparent border-b border-gray-100/70 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid lg:grid-cols-12 gap-7 items-center">
          
          {/* Left Column Text & CTA */}
          <div className="lg:col-span-4 min-w-0 space-y-4 text-left">
            <h2 className="text-3xl md:text-5xl font-black text-brand-navy tracking-tight leading-tight">
              {siteSettings.testimonials_title ? (
                <span dangerouslySetInnerHTML={{ __html: siteSettings.testimonials_title }} />
              ) : (
                <>
                  Real Stories.<br />
                  <span className="text-brand-orange">Real Success.</span>
                </>
              )}
            </h2>

            <p className="text-xs md:text-sm text-gray-500 font-semibold leading-relaxed">
              {siteSettings.testimonials_subtitle || "Our students achieve their goals and transform their careers."}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => openModal("Book a Free Consultation")}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-brand-blue px-7 py-4 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-opacity-90 transition-all hover:scale-[1.01] cursor-pointer"
              >
                <span>View More Success Stories</span>
                <span>→</span>
              </button>

              {isCarousel && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrev}
                    className="h-10 w-10 rounded-xl border border-gray-200 hover:border-brand-blue hover:bg-brand-blue/5 text-gray-600 hover:text-brand-blue flex items-center justify-center transition-all cursor-pointer"
                    title="Previous Testimonial"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={handleNext}
                    className="h-10 w-10 rounded-xl border border-gray-200 hover:border-brand-blue hover:bg-brand-blue/5 text-gray-600 hover:text-brand-blue flex items-center justify-center transition-all cursor-pointer"
                    title="Next Testimonial"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column Testimonials Cards (Auto-Scrolling Carousel + Light Arrows on Mobile, 3-Col Grid on sm+) */}
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={() => setIsHovered(true)}
            onTouchEnd={() => setTimeout(() => setIsHovered(false), 3000)}
            className="lg:col-span-8 min-w-0 relative"
          >
            {/* Light Left Arrow (Mobile) */}
            <button
              type="button"
              onClick={() => {
                setIsHovered(true);
                handleMobileScroll("left");
                setTimeout(() => setIsHovered(false), 4000);
              }}
              aria-label="Previous Story"
              className="sm:hidden absolute -left-2 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/90 hover:bg-white text-slate-500 hover:text-brand-blue border border-gray-200/80 shadow-sm backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Light Right Arrow (Mobile) */}
            <button
              type="button"
              onClick={() => {
                setIsHovered(true);
                handleMobileScroll("right");
                setTimeout(() => setIsHovered(false), 4000);
              }}
              aria-label="Next Story"
              className="sm:hidden absolute -right-2 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/90 hover:bg-white text-slate-500 hover:text-brand-blue border border-gray-200/80 shadow-sm backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>

            <div
              ref={scrollRef}
              className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 sm:pb-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {visibleTestimonials.map((item, idx) => (
                <div
                  key={idx}
                  className="shrink-0 w-full sm:w-auto snap-center bg-white rounded-3xl border border-gray-200/80 p-6 flex flex-col justify-between hover:shadow-xl transition-all duration-500 hover:translate-y-[-4px] text-left space-y-5"
                >
                <div className="space-y-4">
                  {/* Rating Stars on Left & Badge on Right (Matches Reference Image 1) */}
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-400 gap-0.5">
                      {[...Array(parseInt(item.rating || 5))].map((_, i) => (
                        <Star key={i} size={13} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${item.badgeColor || 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}>
                      {item.badge || 'Promotion'}
                    </span>
                  </div>

                  {/* Quote */}
                  <p className="text-xs text-gray-600 font-semibold leading-relaxed italic line-clamp-4">
                    "{String(item.quote || item.content || "").replace(/&hellip;|&#8230;/g, "…").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")}"
                  </p>
                </div>

                {/* Author Info + Bottom Blue Underlined Credential */}
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-brand-blue/10 text-brand-blue font-bold flex items-center justify-center text-sm border border-brand-blue/20 shrink-0">
                      {item.name ? item.name.charAt(0) : "S"}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-brand-navy">{item.name}</h4>
                      <p className="text-[10px] text-gray-400 font-bold">{item.role} • {item.location || 'USA'}</p>
                    </div>
                  </div>
                  <div className="pt-1">
                    <span className="inline-block text-[11px] font-extrabold text-brand-blue border-b-2 border-brand-blue pb-0.5">
                      {item.cert || "Certified PMP®"}
                    </span>
                  </div>
                </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
