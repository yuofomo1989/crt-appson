"use client";

import React from "react";
import Link from "next/link";
import { Phone, Users, ArrowRight, ChevronRight } from "lucide-react";
import {
  getRawPageHeroSettings,
  getHeroImageConfig,
  interpolateHeroText,
  buildEdgeMask,
  PAGE_HERO_DEFAULTS,
} from "@/lib/heroImage";

const defaultOpenModal = (title = "Book a Free Consultation") => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("openConsultationModal", { detail: { title } }));
  }
};

export default function PageHeroBanner({
  pageKey = "home",
  siteSettings = {},
  templateVars = {},
  fallback = null,
  fallbackTitle,
  fallbackHighlight,
  fallbackSubtitle,
  fallbackPill,
  fallbackPrimaryText,
  fallbackPrimaryUrl,
  fallbackSecondaryText,
  onSecondaryClick,
  breadcrumb = null,
  customActions = null,
  bottomSlot = null,
}) {
  const rawSettings = getRawPageHeroSettings(siteSettings, pageKey);
  const baseDefaults =
    PAGE_HERO_DEFAULTS[pageKey] ||
    (pageKey.startsWith("category:")
      ? PAGE_HERO_DEFAULTS["category:default"]
      : pageKey.startsWith("course:")
      ? PAGE_HERO_DEFAULTS["course:default"]
      : PAGE_HERO_DEFAULTS.home);

  const cfg = getHeroImageConfig(rawSettings, baseDefaults);

  const justify =
    cfg.align === "left" ? "flex-start" : cfg.align === "center" ? "center" : "flex-end";

  const effFallbackTitle = fallbackTitle || fallback?.title;
  const effFallbackHighlight = fallbackHighlight || fallback?.highlight;
  const effFallbackSubtitle = fallbackSubtitle || fallback?.subtitle;
  const effFallbackPill = fallbackPill || fallback?.pill;
  const effFallbackPrimaryText = fallbackPrimaryText || fallback?.ctaPrimary || fallback?.ctaPrimaryText;
  const effFallbackPrimaryUrl = fallbackPrimaryUrl || fallback?.ctaPrimaryHref || fallback?.ctaPrimaryUrl;
  const effFallbackSecondaryText = fallbackSecondaryText || fallback?.ctaSecondary || fallback?.ctaSecondaryText;
  const effOnSecondaryClick = onSecondaryClick || fallback?.onSecondaryClick;

  const pillText = interpolateHeroText(
    cfg.pillText !== undefined && cfg.pillText !== "" ? cfg.pillText : effFallbackPill || "",
    templateVars
  );
  const titleHtml = interpolateHeroText(
    cfg.title || effFallbackTitle || "Get Certified.",
    templateVars
  );
  const highlightText = interpolateHeroText(
    cfg.highlightText !== undefined ? cfg.highlightText : effFallbackHighlight || "",
    templateVars
  );
  const subtitleText = interpolateHeroText(
    cfg.subtitle || effFallbackSubtitle || "",
    templateVars
  );

  const primaryText = cfg.ctaPrimaryText || effFallbackPrimaryText || "Explore Certifications";
  const primaryUrl = cfg.ctaPrimaryUrl || effFallbackPrimaryUrl || "/certifications";
  const secondaryText = cfg.ctaSecondaryText || effFallbackSecondaryText || "Talk to an Advisor";

  const badgeCount =
    cfg.badgeCount || siteSettings?.total_students_trained || "50,000+";
  const badgeText =
    cfg.badgeSubtitle || "Professionals Trained Worldwide";

  const isOverlayMode = cfg.layout === "overlay";
  const enabledCards = (cfg.floatingCards || []).filter((c) => c.enabled && c.url);

  const backdropClass =
    cfg.textBackdrop === "white_card"
      ? "bg-white/95 backdrop-blur-md p-5 sm:p-6 rounded-2xl shadow-xl border border-slate-100"
      : cfg.textBackdrop === "soft_glass"
      ? "bg-white/75 backdrop-blur-md p-5 sm:p-6 rounded-2xl shadow-md border border-white/70"
      : "";

  const textAlignClass =
    cfg.textAlign === "center"
      ? "text-center items-center"
      : cfg.textAlign === "right"
      ? "text-right items-end"
      : "text-left items-start";

  const handleSecondary = () => {
    if (effOnSecondaryClick) {
      effOnSecondaryClick();
    } else {
      defaultOpenModal(secondaryText);
    }
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-blue-100/80 bg-[#f4f8ff]">
      {/* =========================================================
          1:1 CANVAS STAGE (Matches Admin HeroImageEditor 100%)
         ========================================================= */}
      <div
        className="relative w-full overflow-hidden pt-0 lg:pt-0 pb-4 lg:pb-0 flex items-center"
        style={{
          backgroundColor: cfg.bgColor || "#eaf4ff",
          "--hero-min-h": `${cfg.bannerHeight}px`,
        }}
      >
        {/* LAYER 1: FULL-SECTION BACKGROUND BANNER (Desktop >= lg) */}
        {isOverlayMode && cfg.bgUrl ? (
          <div className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cfg.bgUrl}
              alt="Hero Banner"
              draggable={false}
              className="w-full h-full block select-none"
              style={{
                objectFit: cfg.bgFit || "fill",
                objectPosition: "right center",
                transform: `translate(${cfg.bgOffX}px, ${cfg.bgOffY}px) scale(${
                  (cfg.bgZoom || 100) / 100
                })`,
                transformOrigin: "center center",
              }}
            />
          </div>
        ) : (
          <div className="absolute top-0 right-0 w-[55%] h-full pointer-events-none hidden lg:block z-0">
            <div className="absolute -top-10 right-0 w-[580px] h-[580px] rounded-full bg-gradient-to-br from-blue-100/50 via-sky-50/40 to-transparent blur-2xl"></div>
          </div>
        )}

        {/* LAYER 3: FLOATING MINI-IMAGES / VIDEO CALL CARDS (Full-Banner Coords) */}
        {enabledCards.length > 0 && (
          <div
            className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none select-none"
            style={{ zIndex: 20 }}
          >
            {enabledCards.map((card) => (
              <div
                key={card.id}
                className="absolute overflow-hidden"
                style={{
                  left: `${card.x}%`,
                  top: `${card.y}%`,
                  width: `${card.width}px`,
                  height: `${card.height}px`,
                  borderRadius: `${card.radius}px`,
                  border:
                    card.border > 0
                      ? `${card.border}px solid rgba(255, 255, 255, 0.95)`
                      : "none",
                  boxShadow: card.shadow
                    ? "0 14px 30px -6px rgba(9, 30, 66, 0.32), 0 4px 10px -2px rgba(9, 30, 66, 0.16)"
                    : "none",
                  zIndex: card.zIndex || 20,
                  backgroundColor: "#ffffff",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.url}
                  alt={card.label || "Live participant"}
                  draggable={false}
                  className="w-full h-full object-cover block"
                />
                {card.liveDot && (
                  <span className="absolute top-2 left-2 flex items-center gap-1 bg-slate-900/65 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* LAYER 5: FLOATING STATS BADGE (50,000+ / 500+ Trained) */}
        {cfg.showBadge && (
          <div
            className="hidden lg:flex absolute bg-brand-blue text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl shadow-xl shadow-blue-600/30 border border-white/20 items-center gap-3 pointer-events-none select-none"
            style={{
              left: `${cfg.badgeX}%`,
              top: `${cfg.badgeY}%`,
              zIndex: 35,
            }}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white shadow-inner">
              <Users size={18} />
            </div>
            <div className="text-left">
              <p className="text-sm sm:text-base font-black leading-tight">{badgeCount}</p>
              <p className="text-[10px] text-blue-100 font-semibold leading-tight">
                {badgeText}
              </p>
            </div>
          </div>
        )}

        {/* MAIN 1280px CONTENT CONTAINER (Holds Breadcrumb + Layers 2 & 4) */}
        <div
          className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:h-[var(--hero-min-h)] lg:min-h-[var(--hero-min-h)] flex flex-col justify-center pointer-events-none"
          style={{ zIndex: Math.max(cfg.textZ || 30, cfg.mainZ || 10) }}
        >
          {breadcrumb && (
            <div className="pointer-events-auto pb-2 pt-1">
              {Array.isArray(breadcrumb) ? (
                <nav className="text-[11px] text-slate-500 font-semibold flex flex-wrap gap-1.5 items-center">
                  {breadcrumb.map((item, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <ChevronRight size={12} className="text-slate-300" />}
                      {item.href ? (
                        <Link href={item.href} className="hover:text-[#0066FF] transition-colors">
                          {item.label}
                        </Link>
                      ) : (
                        <span className="text-slate-800 font-bold">{item.label}</span>
                      )}
                    </React.Fragment>
                  ))}
                </nav>
              ) : (
                breadcrumb
              )}
            </div>
          )}

          <div className="w-full grid lg:grid-cols-12 gap-4 lg:gap-6 items-center pt-0 pb-1 lg:py-2">
            {/* LAYER 4: TEXT, PILL, BUTTONS & TRUSTPILOT BLOCK */}
            <div
              className={`order-2 lg:order-1 lg:col-span-7 flex flex-col justify-center space-y-3 relative pointer-events-auto ${textAlignClass} ${backdropClass} lg:translate-x-[var(--tx)] lg:translate-y-[var(--ty)]`}
              style={{
                "--tx": `${cfg.textOffX}px`,
                "--ty": `${cfg.textOffY}px`,
                maxWidth: `${cfg.textMaxW}px`,
                zIndex: cfg.textZ || 30,
              }}
            >
              {pillText && (
                <span className="inline-block px-3.5 py-1 rounded-full bg-blue-100/90 border border-blue-200/80 text-[#0066cc] text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider w-fit">
                  {pillText}
                </span>
              )}

              <h1
                className="font-black text-[#0B1E33] tracking-tight leading-[1.15] text-[25px] sm:text-4xl lg:text-[length:var(--hero-title-sz)]"
                style={{
                  "--hero-title-sz": `${cfg.titleSize}px`,
                }}
              >
                <span dangerouslySetInnerHTML={{ __html: titleHtml }} />
                {highlightText ? (
                  <>
                    {" "}
                    <br className="hidden sm:inline" />
                    <span className="text-brand-orange">{highlightText}</span>
                  </>
                ) : null}
              </h1>

              {subtitleText && (
                <p className="max-w-xl text-sm sm:text-base text-slate-700 font-medium leading-relaxed">
                  {subtitleText}
                </p>
              )}

              {customActions ? (
                <div className="w-full pt-1">{customActions}</div>
              ) : (
                <div
                  className={`flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3.5 pt-1 w-full sm:w-auto ${
                    cfg.textAlign === "center"
                      ? "justify-center"
                      : cfg.textAlign === "right"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {primaryUrl.startsWith("#") ? (
                    <a
                      href={primaryUrl}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange hover:bg-orange-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition-all hover:scale-[1.02] active:scale-[0.99]"
                    >
                      <span>{primaryText}</span>
                      <ArrowRight size={15} />
                    </a>
                  ) : (
                    <Link
                      href={primaryUrl}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange hover:bg-orange-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition-all hover:scale-[1.02] active:scale-[0.99]"
                    >
                      <span>{primaryText}</span>
                      <ArrowRight size={15} />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleSecondary}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-blue/30 bg-white/95 hover:bg-blue-50/80 px-5 py-3 text-sm font-bold text-brand-blue shadow-xs transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <Phone size={15} className="text-brand-blue" />
                    <span>{secondaryText}</span>
                  </button>
                </div>
              )}

              {cfg.showTrustpilot && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-semibold text-slate-700">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className="flex h-5 w-5 items-center justify-center rounded-xs bg-[#00B67A] text-white text-[11px] font-bold"
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="font-bold text-slate-900">4.8/5</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-600">1,500+ Reviews on</span>
                  <span className="flex items-center gap-1 font-bold text-slate-900">
                    <span className="text-[#00B67A]">★</span> Trustpilot
                  </span>
                </div>
              )}
            </div>

            {/* LAYER 2: FOREGROUND IMAGE / MOBILE PREVIEW */}
            <div
              className="order-1 lg:order-2 lg:col-span-5 relative flex items-center justify-center lg:justify-[var(--hero-justify)] min-h-[180px] lg:min-h-0 pointer-events-auto"
              style={{
                "--hero-justify": justify,
                zIndex: cfg.mainZ || 10,
              }}
            >
              {isOverlayMode && !cfg.mainEnabled && (
                <div className="lg:hidden relative -mx-4 sm:-mx-6 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/uploads/hero_banner_mobile_1794397659.png"
                    alt="Certification Planner Live Training"
                    draggable={false}
                    className="w-full h-auto block select-none pointer-events-none"
                  />
                  {/* Seamless bottom fade into hero background */}
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-10"
                    style={{
                      background: `linear-gradient(to top, ${cfg.bgColor || "#eaf4ff"} 0%, transparent 100%)`,
                    }}
                  />
                </div>
              )}

              {(cfg.mainEnabled || !isOverlayMode) && cfg.mainUrl && (
                <div
                  className="relative -mx-4 sm:-mx-6 lg:mx-0 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)] lg:w-full lg:max-w-none overflow-hidden lg:overflow-visible lg:translate-x-[var(--mx)] lg:translate-y-[var(--my)]"
                  style={{
                    maxWidth: "none",
                    height: cfg.height
                      ? `${cfg.height}px`
                      : cfg.fit === "cover"
                      ? "100%"
                      : undefined,
                    minHeight: cfg.fit === "cover" ? 280 : undefined,
                    "--mx": `${cfg.offX}px`,
                    "--my": `${cfg.offY}px`,
                  }}
                >
                  {/* Mobile Wave Background so hero image isn't on flat empty space */}
                  {isOverlayMode && cfg.bgUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={cfg.bgUrl}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="lg:hidden absolute inset-0 w-full h-full object-cover object-right opacity-90 pointer-events-none select-none"
                    />
                  )}

                  {cfg.showCircle && (
                    <div className="absolute -top-6 right-4 sm:right-8 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#E5EEF9] -z-10 pointer-events-none"></div>
                  )}

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cfg.mainUrl}
                    alt="Certification Planner Live Training"
                    draggable={false}
                    className="relative z-10 select-none pointer-events-none block pt-2 lg:pt-0 px-3 sm:px-4 lg:px-0"
                    style={{
                      width: "100%",
                      height: cfg.fit === "cover" || cfg.height ? "100%" : "auto",
                      objectFit: cfg.fit,
                      objectPosition:
                        cfg.fit === "contain" ? "center bottom" : "center center",
                      ...buildEdgeMask(cfg.fade),
                    }}
                  />

                  {/* Seamless bottom fade into hero background on mobile */}
                  <div
                    className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 h-14 z-20"
                    style={{
                      background: `linear-gradient(to top, ${cfg.bgColor || "#eaf4ff"} 0%, transparent 100%)`,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Optional Bottom Strip (e.g. 5-Item Stats Strip on Course/Category/Corporate/About) */}
      {bottomSlot && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 pt-2 relative z-20">
          {bottomSlot}
        </div>
      )}
    </section>
  );
}
