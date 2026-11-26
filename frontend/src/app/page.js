"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBadges from "@/components/TrustBadges";
import CareerPaths from "@/components/CareerPaths";
import PopularCertificationsLogos from "@/components/PopularCertificationsLogos";
import Testimonials from "@/components/Testimonials";
import WhyChooseUs from "@/components/WhyChooseUs";
import CorporateBanner from "@/components/CorporateBanner";
import UpcomingLiveClasses from "@/components/UpcomingLiveClasses";
import FaqSection from "@/components/FaqSection";
import PreFooter from "@/components/PreFooter";
import Footer from "@/components/Footer";

import initialCourses from "@/data/courses_db.json";
import initialCategories from "@/data/categories_db.json";
import initialSchedules from "@/data/schedules_db.json";
import initialSiteSettings from "@/data/site_settings_db.json";

export default function Home() {
  const [siteSettings, setSiteSettings] = useState(initialSiteSettings || {});
  const [categories, setCategories] = useState(initialCategories || []);
  const [courses, setCourses] = useState(initialCourses || []);
  const [schedules, setSchedules] = useState(initialSchedules || []);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
    
    Promise.all([
      fetch(`${apiUrl}/settings/`).then(r => r.json()).catch(() => fetch(`${apiUrl}/admin/settings/`).then(r => r.json())).catch(() => ({})),
      fetch(`${apiUrl}/categories/`).then(r => r.json()).catch(() => ({})),
      fetch(`${apiUrl}/courses/`).then(r => r.json()).catch(() => ({})),
      fetch(`${apiUrl}/schedules/`).then(r => r.json()).catch(() => ({}))
    ]).then(([stData, catData, cData, sData]) => {
      if (stData && stData.status === "success" && stData.data) setSiteSettings(stData.data);
      if (catData && catData.status === "success" && catData.data && catData.data.length > 0) setCategories(catData.data);
      if (cData && cData.status === "success" && cData.data && cData.data.length > 0) setCourses(cData.data);
      if (sData && sData.status === "success" && sData.data && sData.data.length > 0) setSchedules(sData.data);
    }).catch(() => {
      // Keep initial local database state if network or mixed content blocks fetch
    });
  }, []);

  return (
    <div className="min-h-screen font-sans overflow-x-clip bg-[#fbfdff]">
      <Navbar siteSettings={siteSettings} categories={categories} />

      {/* Themed area: start of theme at top (under Hero), smooth center, end of theme once at bottom of homepage */}
      <div className="relative isolate bg-[#fbfdff]">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none -z-10 overflow-hidden opacity-25"
        >
          {/* 1. Start of theme (top wave - behind TrustBadges & Career Paths) */}
          <div
            className="absolute top-[430px] left-0 w-full aspect-[682/1024]"
            style={{
              backgroundImage: "url('/images/home-theme-bg-v2.jpg')",
              backgroundSize: "100% 100%",
              backgroundRepeat: "no-repeat",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 4%, black 42%, transparent 58%)",
              maskImage: "linear-gradient(to bottom, transparent 0%, black 4%, black 42%, transparent 58%)",
            }}
          />
          {/* 2. Middle section wave flow (mirrored S-curve so middle is never empty and doesn't look duplicated) */}
          <div
            className="absolute top-[33%] left-0 w-full aspect-[682/1024] scale-x-[-1]"
            style={{
              backgroundImage: "url('/images/home-theme-bg-v2.jpg')",
              backgroundSize: "100% 100%",
              backgroundRepeat: "no-repeat",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 38%, transparent 54%)",
              maskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 38%, transparent 54%)",
            }}
          />
          {/* 3. Lower-middle wave flow (behind Upcoming Live Classes) */}
          <div
            className="absolute top-[55%] left-0 w-full aspect-[682/1024]"
            style={{
              backgroundImage: "url('/images/home-theme-bg-v2.jpg')",
              backgroundSize: "100% 100%",
              backgroundRepeat: "no-repeat",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 38%, transparent 54%)",
              maskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 38%, transparent 54%)",
            }}
          />
          {/* 4. End of theme (bottom wave - behind FAQ section at homepage end) */}
          <div
            className="absolute bottom-0 left-0 w-full aspect-[682/1024]"
            style={{
              backgroundImage: "url('/images/home-theme-bg-v2.jpg')",
              backgroundSize: "100% 100%",
              backgroundRepeat: "no-repeat",
              WebkitMaskImage: "linear-gradient(to top, black 0%, black 42%, transparent 58%)",
              maskImage: "linear-gradient(to top, black 0%, black 42%, transparent 58%)",
            }}
          />
        </div>
        <main className="relative z-10">
          {/* Section 1: Hero */}
          <Hero siteSettings={siteSettings} />

          {/* Stats Strip under Hero */}
          <TrustBadges siteSettings={siteSettings} />

          {/* Section 2: Choose Your Career Path */}
          <CareerPaths categories={categories} courses={courses} />

          {/* Section 3: Popular Certifications Vendor Strip */}
          <PopularCertificationsLogos siteSettings={siteSettings} />

          {/* Section 4: Real Stories. Real Success. */}
          <Testimonials siteSettings={siteSettings} />

          {/* Section 5: Why Choose Certification Planner? */}
          <WhyChooseUs siteSettings={siteSettings} />

          {/* Section 6: Corporate Training Solutions */}
          <CorporateBanner siteSettings={siteSettings} />

          {/* Section 7: Upcoming Live Classes */}
          <UpcomingLiveClasses schedules={schedules} courses={courses} />

          {/* Section 8: Frequently Asked Questions (FAQ) */}
          <FaqSection siteSettings={siteSettings} />
        </main>
      </div>

      {/* Section 9: Ready to Advance Your Career CTA */}
      <PreFooter siteSettings={siteSettings} />
      <Footer siteSettings={siteSettings} />
    </div>
  );
}
