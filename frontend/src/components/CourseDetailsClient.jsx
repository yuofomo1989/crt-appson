"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ShieldCheck,
  BookOpen,
  Clock,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Phone,
  Award,
  FileText,
  GraduationCap,
  Users,
  Laptop,
  Video,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Layers,
  Headphones,
  BarChart3,
  MapPin,
  Building2,
  TrendingUp,
  Check
} from "lucide-react";

import initialSiteSettings from "@/data/site_settings_db.json";

const openModal = (title = "Book a Free Consultation") => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("openConsultationModal", { detail: { title } }));
  }
};

const DEFAULT_CITIES = [
  "New York, NY",
  "Chicago, IL",
  "Los Angeles, CA",
  "Houston, TX",
  "Dallas, TX",
  "Atlanta, GA",
  "San Francisco, CA",
  "Seattle, WA",
  "Boston, MA",
  "Washington, DC",
  "Miami, FL",
  "Denver, CO"
];

const DEFAULT_MONTHS = [
  "December 2026",
  "January 2027",
  "February 2027",
  "March 2027"
];

export default function CourseDetailsClient({ course, schedules = [] }) {
  const router = useRouter();

  const [siteSettings, setSiteSettings] = useState(initialSiteSettings || {});
  const currentCourse = course || {};

  // Interactive training enrollment state
  const [selectedFormat, setSelectedFormat] = useState("in_person"); // "in_person" | "live_online" | "self_paced"
  const [selectedCity, setSelectedCity] = useState("New York, NY");
  const [selectedMonth, setSelectedMonth] = useState("December 2026");
  const [selectedBatchIdx, setSelectedBatchIdx] = useState(0);
  const [showAllBatches, setShowAllBatches] = useState(false);

  // 6 Tabs: "overview" | "curriculum" | "included" | "instructor" | "reviews" | "faqs"
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedModules, setExpandedModules] = useState({ 0: true });
  const [expandedFaqs, setExpandedFaqs] = useState({ 0: true });

  // Learner testimonial carousel state
  const [reviewIdx, setReviewIdx] = useState(0);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
        const sRes = await fetch(`${apiUrl}/settings/`).then(r => r.json()).catch(() => null);
        if (sRes && sRes.status === "success" && sRes.data) {
          setSiteSettings(sRes.data);
        }
      } catch (err) {
        // Fallback to preloaded settings
      }
    }
    fetchSettings();
  }, [currentCourse?.slug, currentCourse?.id]);

  // Pricing Tiers ($1,799 In-Person, $999 Live Online, $699 Self-Paced)
  const selfPrice = Number(currentCourse.self_price || currentCourse.pricing_tiers?.self_paced?.price) || 699;
  const livePrice = Number(currentCourse.price || currentCourse.pricing_tiers?.live_online?.price) || 999;
  const inPersonPrice = Number(currentCourse.in_person_price || currentCourse.pricing_tiers?.in_person?.price) || 1799;

  // Extract clean acronym (PMP®, CISSP®, CAPM®, etc.)
  const getAcronym = () => {
    const t = (currentCourse.title || "").toLowerCase();
    if (t.includes("pmp")) return "PMP®";
    if (t.includes("cissp")) return "CISSP®";
    if (t.includes("six sigma") && t.includes("black")) return "LSSBB®";
    if (t.includes("six sigma") && t.includes("green")) return "LSSGB®";
    if (t.includes("six sigma") && t.includes("yellow")) return "LSSYB®";
    if (t.includes("itil")) return "ITIL® 4";
    if (t.includes("scrum master") || t.includes("csm")) return "CSM®";
    if (t.includes("pmi-acp") || t.includes("pmi acp")) return "PMI-ACP®";
    if (t.includes("capm")) return "CAPM®";
    if (t.includes("pgmp")) return "PgMP®";
    if (t.includes("pmi-rmp") || t.includes("pmi rmp")) return "PMI-RMP®";
    if (t.includes("cbap")) return "CBAP®";
    if (t.includes("project+")) return "Project+";
    if (t.includes("cisa")) return "CISA®";
    if (t.includes("cism")) return "CISM®";
    if (t.includes("ceh")) return "CEH®";
    if (t.includes("security+")) return "Security+";
    if (t.includes("devops")) return "DevOps";
    if (t.includes("salesforce")) return "Salesforce";
    if (currentCourse.course_code && !currentCourse.course_code.toUpperCase().startsWith("CP")) {
      return currentCourse.course_code;
    }
    return (currentCourse.title || "PMP®").split(" ")[0];
  };

  const courseAcronym = getAcronym();
  const displayCourseTitle = currentCourse.title || "PMP® Certification Exam Preparation Training";
  const shortCourseTitle = displayCourseTitle.includes("Exam Preparation")
    ? `${courseAcronym} Certification Training`
    : displayCourseTitle;

  // Batches list (supports month filter & show more)
  const allBatches = [
    {
      dates: "Dec 08 – Dec 11, 2026",
      days: "(Tue – Fri)",
      month: "December 2026",
      time: "9:00 AM – 5:00 PM",
      tz: "Eastern Time (ET)",
      duration: "4 Days",
      hours: "(35 Contact Hours)",
      status: "Registration Open",
      statusType: "open"
    },
    {
      dates: "Dec 15 – Dec 18, 2026",
      days: "(Tue – Fri)",
      month: "December 2026",
      time: "9:00 AM – 5:00 PM",
      tz: "Eastern Time (ET)",
      duration: "4 Days",
      hours: "(35 Contact Hours)",
      status: "Filling Fast",
      statusType: "fast"
    },
    {
      dates: "Jan 12 – Jan 15, 2027",
      days: "(Tue – Fri)",
      month: "January 2027",
      time: "9:00 AM – 5:00 PM",
      tz: "Eastern Time (ET)",
      duration: "4 Days",
      hours: "(35 Contact Hours)",
      status: "Registration Open",
      statusType: "open"
    },
    {
      dates: "Jan 25 – Jan 28, 2027",
      days: "(Mon – Thu)",
      month: "January 2027",
      time: "9:00 AM – 5:00 PM",
      tz: "Eastern Time (ET)",
      duration: "4 Days",
      hours: "(35 Contact Hours)",
      status: "Registration Open",
      statusType: "open"
    },
    {
      dates: "Feb 09 – Feb 12, 2027",
      days: "(Tue – Fri)",
      month: "February 2027",
      time: "9:00 AM – 5:00 PM",
      tz: "Eastern Time (ET)",
      duration: "4 Days",
      hours: "(35 Contact Hours)",
      status: "Registration Open",
      statusType: "open"
    }
  ];

  const visibleBatches = showAllBatches ? allBatches : allBatches.slice(0, 3);
  const activeBatch = visibleBatches[selectedBatchIdx] || visibleBatches[0] || allBatches[0];

  const currentFormatMeta =
    selectedFormat === "in_person"
      ? { label: "In-Person Classroom", price: inPersonPrice, city: selectedCity, dates: activeBatch.dates, duration: "4 Days (35 Contact Hours)" }
      : selectedFormat === "live_online"
      ? { label: "Live Online", price: livePrice, city: "Live Virtual Classroom", dates: activeBatch.dates, duration: "4 Days (35 Contact Hours)" }
      : { label: "Self-Paced", price: selfPrice, city: "On-Demand LMS Portal", dates: "Instant Lifetime Access", duration: "Self-Paced (35 Contact Hours)" };

  const handleEnrollSelection = () => {
    if (typeof window !== "undefined") {
      const cartItem = {
        course: displayCourseTitle,
        title: displayCourseTitle,
        format: currentFormatMeta.label,
        price: currentFormatMeta.price,
        date: currentFormatMeta.dates,
        time: selectedFormat === "self_paced" ? "Self-Paced Learning" : `${activeBatch.time} ${activeBatch.tz}`,
        location: currentFormatMeta.city,
        duration: currentFormatMeta.duration
      };
      localStorage.setItem("cp_cart", JSON.stringify(cartItem));
      window.dispatchEvent(new Event("cartUpdated"));
      router.push("/checkout/");
    }
  };

  // What You'll Learn items with icons
  const learningTopics = [
    { icon: <Layers size={16} />, text: "Project Management Fundamentals" },
    { icon: <Users size={16} />, text: "People, Process and Business Environment" },
    { icon: <TrendingUp size={16} />, text: "Predictive, Agile and Hybrid Approaches" },
    { icon: <FileText size={16} />, text: "Project Planning, Execution and Monitoring" },
    { icon: <ShieldCheck size={16} />, text: "Risk, Quality, Procurement and Stakeholder Management" },
    { icon: <BookOpen size={16} />, text: `${courseAcronym} Exam Strategies and Practice Questions` }
  ];

  // Key Benefits checklist
  const keyBenefits = [
    `35 PMI® Contact Hours (PDU-eligible)`,
    `Aligned with PMBOK® 8th Edition`,
    `Expert, PMI-certified instructors`,
    `Exam-focused practice and study resources`,
    `Real-world case studies and examples`,
    `Pass assurance support*`
  ];

  // Curriculum Modules
  const defaultCurriculum = [
    {
      title: "Introduction & Framework Fundamentals",
      lessons: [
        "Core Framework & Global Standards (PMBOK® 8th Edition)",
        "Key Roles, Responsibilities & Governance",
        "Lifecycle Models & Enterprise Tailoring"
      ]
    },
    {
      title: "People & Leadership Domain (42%)",
      lessons: [
        "Building & Leading High-Performing Teams",
        "Stakeholder Engagement & Communication",
        "Conflict Resolution & Servant Leadership"
      ]
    },
    {
      title: "Process & Execution Domain (50%)",
      lessons: [
        "Scope, Schedule & Budget Management",
        "Risk, Quality & Procurement Governance",
        "Agile, Hybrid & Predictive Delivery"
      ]
    },
    {
      title: "Business Environment & Exam Mastery (8%)",
      lessons: [
        "Compliance, Benefits Realization & ROI",
        "Full-Length Simulated Mock Exams",
        "First-Attempt Exam Strategy & Time Management"
      ]
    }
  ];

  const curriculumList =
    Array.isArray(currentCourse.curriculum) && currentCourse.curriculum.length > 0
      ? currentCourse.curriculum
      : defaultCurriculum;

  // Learner Reviews Carousel
  const learnerReviews = [
    {
      name: "Michael R.",
      role: `${courseAcronym} Certified | New York, NY`,
      avatar: "/images/about_us_professionals.jpg",
      quote: `Excellent training, great instructor, and very focused on the ${courseAcronym} exam. The practice questions and tips really helped me pass on my first attempt!`
    },
    {
      name: "Sarah Jenkins",
      role: `${courseAcronym} Certified | Chicago, IL`,
      avatar: "/images/contact_support_agent.jpg",
      quote: `The 4-day bootcamp structure and real-world case studies made complex PMBOK concepts easy to grasp. Passed my exam with Above Target in all domains!`
    },
    {
      name: "David Chen",
      role: `${courseAcronym} Certified | San Francisco, CA`,
      avatar: "/images/about_us_professionals.jpg",
      quote: `Outstanding instructor support and mock exams. Having 35 contact hours and application guidance included saved me weeks of preparation time.`
    },
    {
      name: "Priya Patel",
      role: `${courseAcronym} Certified | Dallas, TX`,
      avatar: "/images/contact_support_agent.jpg",
      quote: `Highly recommend Certification Planner! The interactive sessions and exam strategy breakdown gave me complete confidence on exam day.`
    }
  ];

  const activeReview = learnerReviews[reviewIdx % learnerReviews.length];

  // FAQs
  const defaultFaqs = [
    {
      q: `What is the ${courseAcronym} certification?`,
      a: `The ${courseAcronym} certification is the globally recognized gold-standard credential validating your competence to lead projects, manage teams, and deliver organizational results using proven frameworks.`
    },
    {
      q: `How is the training delivered?`,
      a: `You can choose from In-Person Classroom bootcamps in 120+ cities, Live Online Instructor-Led Classes, or Self-Paced E-Learning with lifetime LMS access.`
    },
    {
      q: `Are there any eligibility requirements for the ${courseAcronym} exam?`,
      a: `Candidates typically require a secondary or four-year degree along with relevant domain experience and 35 hours of formal project management education—which is 100% fulfilled by completing this bootcamp.`
    },
    {
      q: `Does the course come with a pass guarantee?`,
      a: `Yes! Our Pass Assurance support means if you do not pass on your first attempt, you receive free batch retakes and 1-on-1 mentor coaching until you get certified.`
    },
    {
      q: `What does the training fee include?`,
      a: `Your tuition covers instructor-led sessions, official authorized study guides, 35 Contact Hours/PDUs certificate, full-length mock exams, and lifetime LMS access.`
    },
    {
      q: `How do I enroll and select a class date?`,
      a: `Simply select your preferred format, city, and batch date in the "Choose Your Training and Enroll" section above and click "Enroll Now" to complete registration.`
    }
  ];

  const courseFaqs =
    Array.isArray(currentCourse.faqs) && currentCourse.faqs.length >= 4
      ? currentCourse.faqs.slice(0, 6)
      : defaultFaqs;

  return (
    <div className="min-h-screen bg-[#F5F9FF] font-sans antialiased text-slate-800 overflow-x-clip">
      <Navbar siteSettings={siteSettings} />

      {/* ====================================================================
          1. COURSE HERO SECTION (Matches New Reference Mockup)
          ==================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#E9F2FF] via-[#F1F7FF] to-[#F5F9FF] pt-4 pb-6 md:pb-8 border-b border-blue-100/70">
        {/* Soft background decorative wave glow */}
        <div className="absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-blue-200/30 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10 space-y-4">
          {/* Breadcrumb */}
          <nav className="text-xs text-slate-500 font-semibold flex flex-wrap gap-1.5 items-center">
            <Link href="/" className="hover:text-[#0066FF] transition-colors">
              Home
            </Link>
            <ChevronRight size={12} className="text-slate-400" />
            <Link href="/certifications" className="hover:text-[#0066FF] transition-colors">
              Certifications
            </Link>
            <ChevronRight size={12} className="text-slate-400" />
            <span className="text-slate-800 font-bold truncate max-w-[260px] sm:max-w-md">
              {shortCourseTitle.replace(/®/g, "")}
            </span>
          </nav>

          {/* Hero 12-Col Grid */}
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left 7 Cols: Category Pill, Title, Subtitle, 3 Feature Pills, Trustpilot */}
            <div className="lg:col-span-7 space-y-4 text-left">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white/90 border border-blue-200/80 text-[#0B2545] text-[11px] font-extrabold uppercase tracking-wider shadow-2xs">
                {(currentCourse.category_name || "Project Management").toUpperCase()}
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#0B1E33] tracking-tight leading-[1.15]">
                {displayCourseTitle}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
                {currentCourse.description && !currentCourse.description.trim().endsWith("...")
                  ? currentCourse.description
                  : `Instructor-led ${courseAcronym} training aligned with PMBOK® 8th Edition to help you build the skills, earn 35 contact hours, and pass the ${courseAcronym} exam with confidence.`}
              </p>

              {/* 3 Feature Pill Badges */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-blue-100 shadow-2xs text-xs font-bold text-[#0B1E33]">
                  <Calendar size={15} className="text-[#0066FF] shrink-0" />
                  <span>35 Contact Hours</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-blue-100 shadow-2xs text-xs font-bold text-[#0B1E33]">
                  <BookOpen size={15} className="text-[#0066FF] shrink-0" />
                  <span>PMBOK® 8th Edition</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-blue-100 shadow-2xs text-xs font-bold text-[#0B1E33]">
                  <Users size={15} className="text-[#0066FF] shrink-0" />
                  <span>Expert Instructors</span>
                </div>
              </div>

              {/* Trustpilot Strip */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-semibold text-slate-700">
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
                <span className="font-black text-slate-900">4.8/5</span>
                <span className="text-slate-300">|</span>
                <span className="text-[#0066FF] font-bold">1,500+ Reviews on</span>
                <span className="flex items-center gap-1 font-bold text-slate-900">
                  <span className="text-[#00B67A]">★</span> Trustpilot
                </span>
              </div>
            </div>

            {/* Right 5 Cols: Advisor Image Card + Floating 4-Item Checklist */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-gradient-to-br from-[#D8E9FF] via-[#E8F2FF] to-[#CFE4FF] border-2 border-white shadow-lg overflow-hidden min-h-[240px] sm:min-h-[260px] flex items-end justify-between p-4 sm:p-5">
                {/* Decorative Upward Growth Arrow Graphic */}
                <svg
                  className="absolute left-6 top-6 w-36 h-36 text-[#0066FF]/20 pointer-events-none"
                  viewBox="0 0 120 120"
                  fill="none"
                >
                  <path
                    d="M15 95 Q 50 75 88 22 M88 22 L68 26 M88 22 L84 42"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Instructor / Support Specialist Photo */}
                <div className="relative z-10 w-[54%] sm:w-[56%] -mb-5 -ml-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/contact_support_agent.jpg"
                    alt="Certification Planner Instructor"
                    className="w-full h-[220px] sm:h-[245px] object-cover object-top rounded-tr-3xl drop-shadow-md"
                    onError={(e) => {
                      e.target.src = "/uploads/image11_1794595380026.png";
                    }}
                  />
                </div>

                {/* Floating Right Checklist Card */}
                <div className="relative z-20 w-[52%] sm:w-[48%] bg-white/95 backdrop-blur-xs rounded-2xl p-3.5 sm:p-4 shadow-md border border-white/90 space-y-2.5 my-auto">
                  {[
                    "Exam-Focused Training",
                    "Real-World Case Studies",
                    "Practice Exams & Support",
                    "Pass Assurance*"
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[11px] sm:text-xs font-extrabold text-[#0B1E33]">
                      <span className="w-4 h-4 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span className="leading-tight">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. CHOOSE YOUR TRAINING AND ENROLL (Interactive Format + Batch Selector + Your Selection)
          ==================================================================== */}
      <section id="training-formats" className="py-6 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-5 sm:p-7 space-y-6">
            {/* Section Title */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0 mt-0.5">
                <Calendar size={20} />
              </div>
              <div className="text-left">
                <h2 className="text-xl sm:text-2xl font-black text-[#0B1E33] tracking-tight">
                  Choose Your Training and Enroll
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Select your preferred training format, location (for classroom), and an upcoming batch.
                </p>
              </div>
            </div>

            {/* 12-Col Layout: Left 8 Cols (Formats + Filters + Batches) + Right 4 Cols (Your Selection) */}
            <div className="grid lg:grid-cols-12 gap-6 items-stretch">
              {/* LEFT 8 COLS */}
              <div className="lg:col-span-8 flex flex-col justify-between space-y-5">
                {/* 3 Selectable Format Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {[
                    {
                      id: "in_person",
                      title: "In-Person Classroom",
                      subtitle: "Face-to-face training in 120+ cities",
                      price: inPersonPrice,
                      icon: <Building2 size={22} />
                    },
                    {
                      id: "live_online",
                      title: "Live Online",
                      subtitle: "Instructor-led from anywhere",
                      price: livePrice,
                      icon: <Laptop size={22} />
                    },
                    {
                      id: "self_paced",
                      title: "Self-Paced",
                      subtitle: "Learn at your own pace",
                      price: selfPrice,
                      icon: <GraduationCap size={22} />
                    }
                  ].map((fmt) => {
                    const isSelected = selectedFormat === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setSelectedFormat(fmt.id)}
                        className={`relative rounded-2xl p-4 text-left transition-all cursor-pointer border-2 flex flex-col justify-between gap-3 ${
                          isSelected
                            ? "border-[#0066FF] bg-[#F2F7FF] shadow-sm"
                            : "border-slate-200/90 bg-white hover:border-blue-300"
                        }`}
                      >
                        {/* Radio indicator top-right */}
                        <span
                          className={`absolute top-3.5 right-3.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? "border-[#0066FF] bg-[#0066FF]" : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>

                        <div className="flex items-start gap-3 pr-5">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "bg-white text-[#0066FF] border border-blue-200 shadow-2xs"
                                : "bg-slate-50 text-[#0066FF] border border-slate-200/70"
                            }`}
                          >
                            {fmt.icon}
                          </div>
                          <div>
                            <h3 className="text-sm font-black text-[#0B1E33] leading-snug">
                              {fmt.title}
                            </h3>
                            <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
                              {fmt.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="pl-13">
                          <span className="text-xl font-black text-[#0B1E33]">
                            ${fmt.price.toLocaleString()}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* City & Month Selectors (Shown for In-Person & Live Online) */}
                {selectedFormat !== "self_paced" && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
                    {selectedFormat === "in_person" && (
                      <div className="sm:col-span-5 text-left space-y-1.5">
                        <label className="block text-xs font-extrabold text-[#0B1E33]">
                          Select City
                        </label>
                        <div className="relative">
                          <MapPin
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0066FF] pointer-events-none"
                          />
                          <select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-[#0B1E33] focus:outline-none focus:border-[#0066FF] appearance-none cursor-pointer"
                          >
                            {DEFAULT_CITIES.map((city) => (
                              <option key={city} value={city}>
                                {city}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={15}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                          />
                        </div>
                      </div>
                    )}

                    <div className={selectedFormat === "in_person" ? "sm:col-span-5 text-left space-y-1.5" : "sm:col-span-8 text-left space-y-1.5"}>
                      <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B1E33]">
                        <Clock size={13} className="text-[#10B981]" />
                        <span>Select Month</span>
                      </label>
                      <div className="relative">
                        <Calendar
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0066FF] pointer-events-none"
                        />
                        <select
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(e.target.value)}
                          className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-[#0B1E33] focus:outline-none focus:border-[#0066FF] appearance-none cursor-pointer"
                        >
                          {DEFAULT_MONTHS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={15}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                        />
                      </div>
                    </div>

                    <div className={selectedFormat === "in_person" ? "sm:col-span-2 text-right pb-2" : "sm:col-span-4 text-right pb-2"}>
                      <button
                        type="button"
                        onClick={() => setShowAllBatches(!showAllBatches)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0066FF] hover:underline cursor-pointer"
                      >
                        <span>{showAllBatches ? "Show Less" : "Show More Dates"}</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Upcoming Classes List */}
                {selectedFormat !== "self_paced" ? (
                  <div className="space-y-3 text-left">
                    <h3 className="text-sm sm:text-base font-black text-[#0B1E33]">
                      {selectedFormat === "in_person"
                        ? `Upcoming In-Person Classes in ${selectedCity}`
                        : "Upcoming Live Online Instructor-Led Classes"}
                    </h3>

                    <div className="rounded-2xl border border-slate-200/90 overflow-hidden divide-y divide-slate-200/70">
                      {visibleBatches.map((batch, bIdx) => {
                        const isBatchSelected = selectedBatchIdx === bIdx;
                        return (
                          <div
                            key={bIdx}
                            onClick={() => setSelectedBatchIdx(bIdx)}
                            className={`p-3.5 sm:px-4 sm:py-3.5 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 cursor-pointer transition-colors ${
                              isBatchSelected ? "bg-[#F2F7FF]" : "bg-white hover:bg-slate-50/80"
                            }`}
                          >
                            {/* Col 1 (4 Cols): Left Radio + Date */}
                            <div className="sm:col-span-4 flex items-center gap-3">
                              <span
                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isBatchSelected
                                    ? "border-[#0066FF] bg-[#0066FF]"
                                    : "border-slate-300 bg-white"
                                }`}
                              >
                                {isBatchSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </span>
                              <div>
                                <p className="text-xs sm:text-sm font-black text-[#0B1E33] whitespace-nowrap">
                                  {batch.dates}
                                </p>
                                <p className="text-[11px] text-slate-500 font-medium">
                                  {batch.days}
                                </p>
                              </div>
                            </div>

                            {/* Col 2 (3 Cols): Time */}
                            <div className="sm:col-span-3 flex items-start gap-2 pl-7 sm:pl-0">
                              <Clock size={14} className="text-[#0066FF] shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs font-extrabold text-[#0B1E33] whitespace-nowrap">
                                  {batch.time}
                                </p>
                                <p className="text-[11px] text-slate-500 font-medium">
                                  {batch.tz}
                                </p>
                              </div>
                            </div>

                            {/* Col 3 (2 Cols): Duration */}
                            <div className="sm:col-span-2 flex items-start gap-2 pl-7 sm:pl-0">
                              <Calendar size={14} className="text-[#0066FF] shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs font-extrabold text-[#0B1E33] whitespace-nowrap">
                                  {batch.duration}
                                </p>
                                <p className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                                  {batch.hours}
                                </p>
                              </div>
                            </div>

                            {/* Col 4 (3 Cols): Status Pill + Right Radio Ring */}
                            <div className="sm:col-span-3 flex items-center justify-end gap-3 pl-7 sm:pl-0">
                              <span
                                className={`w-[126px] text-center py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                                  batch.statusType === "fast"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                }`}
                              >
                                {batch.status}
                              </span>
                              <span
                                className={`hidden sm:flex w-4 h-4 rounded-full border-2 items-center justify-center shrink-0 ${
                                  isBatchSelected
                                    ? "border-[#0066FF]"
                                    : "border-slate-300"
                                }`}
                              >
                                {isBatchSelected && (
                                  <span className="w-2 h-2 rounded-full bg-[#0066FF]" />
                                )}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-blue-100 bg-[#F4F8FE] p-5 text-left space-y-2">
                    <h3 className="text-sm sm:text-base font-black text-[#0B1E33]">
                      Self-Paced On-Demand Learning Package
                    </h3>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed">
                      Get immediate lifetime access to all recorded modules, official study guides, 35 Contact Hours certificate, and full-length mock exams at your own schedule.
                    </p>
                  </div>
                )}

                {/* Prefer Live Online / Classroom Switch Banner */}
                <div className="rounded-2xl bg-[#EEF5FF] border border-blue-100/90 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                      <Laptop size={18} />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-black text-[#0B1E33]">
                        {selectedFormat === "in_person"
                          ? "Prefer Live Online Training?"
                          : "Prefer In-Person Classroom Training?"}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-600 font-medium">
                        {selectedFormat === "in_person"
                          ? `Join the same instructor-led ${courseAcronym} training from anywhere.`
                          : `Attend face-to-face classroom training in ${selectedCity} or 120+ cities.`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedFormat(selectedFormat === "in_person" ? "live_online" : "in_person")
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0066FF] hover:underline shrink-0 cursor-pointer"
                  >
                    <span>
                      {selectedFormat === "in_person"
                        ? "View Online Batches"
                        : "View Classroom Batches"}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* RIGHT 4 COLS: YOUR SELECTION SUMMARY CARD */}
              <div className="lg:col-span-4 flex">
                <div className="w-full h-full rounded-2xl bg-[#F5F9FF] border border-blue-100/90 p-5 sm:p-6 flex flex-col justify-between gap-4 text-left shadow-2xs">
                  <h3 className="text-base sm:text-lg font-black text-[#0B1E33] border-b border-blue-100 pb-3">
                    Your Selection
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-500 font-semibold shrink-0">Course</span>
                      <span className="font-extrabold text-[#0B1E33] text-right">
                        {shortCourseTitle}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-500 font-semibold shrink-0">Format</span>
                      <span className="font-extrabold text-[#0B1E33] text-right">
                        {currentFormatMeta.label}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-500 font-semibold shrink-0">City</span>
                      <span className="font-extrabold text-[#0B1E33] text-right">
                        {currentFormatMeta.city}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-500 font-semibold shrink-0">Dates</span>
                      <span className="font-extrabold text-[#0B1E33] text-right">
                        {currentFormatMeta.dates}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-500 font-semibold shrink-0">Duration</span>
                      <span className="font-extrabold text-[#0B1E33] text-right">
                        {currentFormatMeta.duration}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-blue-100 flex items-baseline justify-between">
                    <span className="text-sm font-black text-[#0B1E33]">Course Fee</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-[#0B1E33]">
                        ${currentFormatMeta.price.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-slate-500">USD</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleEnrollSelection}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-black text-sm shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Enroll Now</span>
                    <ArrowRight size={16} />
                  </button>

                  <div className="pt-2 space-y-2.5 text-xs font-bold text-slate-600">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck size={16} className="text-[#0066FF] shrink-0" />
                      <span>Secure Payment</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Calendar size={16} className="text-[#0066FF] shrink-0" />
                      <span>Instant Confirmation</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Headphones size={16} className="text-[#0066FF] shrink-0" />
                      <span>Training Support</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. 6 UNDERLINE TABS + 3-COLUMN COURSE OVERVIEW SECTION
          ==================================================================== */}
      <section className="py-4 px-4 md:px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* 6 Underline Tabs Bar */}
          <div className="border-b border-slate-200 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
            {[
              { id: "overview", label: "Overview" },
              { id: "curriculum", label: "Curriculum" },
              { id: "included", label: "What's Included" },
              { id: "instructor", label: "Instructor" },
              { id: "reviews", label: "Reviews" },
              { id: "faqs", label: "FAQs" }
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-xs sm:text-sm font-extrabold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#0066FF] text-[#0066FF]"
                      : "border-transparent text-slate-600 hover:text-[#0B1E33]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW (3-Column Layout: Course Overview + What You'll Learn + 2 ATP/35Hrs Cards) */}
          {activeTab === "overview" && (
            <div className="grid lg:grid-cols-12 gap-6 items-stretch">
              {/* Left 5 Cols: Course Overview + Key Benefits */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs text-left space-y-5 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">
                    Course Overview
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                    Our {shortCourseTitle} is a comprehensive, instructor-led program designed to help you meet the 35 contact hour requirement and prepare for the {courseAcronym} exam. The training covers the latest PMBOK® 8th Edition, exam strategies, practice questions, and real-world project management applications.
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <h4 className="text-sm sm:text-base font-black text-[#0B1E33]">
                    Key Benefits
                  </h4>
                  <ul className="space-y-2.5 text-xs sm:text-sm font-bold text-slate-700">
                    {keyBenefits.map((benefit, bIdx) => (
                      <li key={bIdx} className="flex items-center gap-2.5">
                        <Check size={16} className="text-[#10B981] shrink-0" strokeWidth={3} />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Middle 4 Cols: What You'll Learn Card */}
              <div className="lg:col-span-4 bg-[#EEF5FF] rounded-3xl border border-blue-100/90 p-5 sm:p-6 shadow-2xs text-left space-y-4 flex flex-col justify-between">
                <h3 className="text-base sm:text-lg font-black text-[#0B1E33]">
                  What You&apos;ll Learn
                </h3>
                <div className="space-y-3 flex-1 flex flex-col justify-around">
                  {learningTopics.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0 shadow-2xs">
                        {item.icon}
                      </div>
                      <p className="text-xs sm:text-[13px] font-bold text-[#0B1E33] leading-snug pt-1">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 3 Cols: 2 Stacked Cards (PMI Authorized Training Partner + 35 Contact Hours) */}
              <div className="lg:col-span-3 flex flex-col justify-between gap-5">
                {/* Top Card: PMI Authorized Training Partner (Scaled Up to Fill Space Cleanly) */}
                <div className="flex-1 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs text-left flex flex-col justify-center space-y-4">
                  <div className="flex items-center gap-4">
                    <svg
                      width="56"
                      height="56"
                      viewBox="0 0 44 44"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="shrink-0"
                    >
                      {/* Top-Left: Bold Navy "P" */}
                      <path
                        d="M4 4H14.5C18.2 4 20.5 6.1 20.5 9.5C20.5 12.9 18.2 15 14.5 15H9.5V20H4V4ZM9.5 10.8H13.8C15.1 10.8 15.8 10.2 15.8 9.4C15.8 8.6 15.1 8 13.8 8H9.5V10.8Z"
                        fill="#0B1E33"
                      />
                      {/* Top-Right: Orange "M" Bowtie */}
                      <path
                        d="M24 4L31.5 11.2V4H32.5V11.2L40 4V20L32.5 12.8V20H31.5V12.8L24 20V4Z"
                        fill="#FF6100"
                      />
                      {/* Bottom-Left: Cyan/Teal "I" Hourglass */}
                      <path
                        d="M4 24H20V26.5L14.5 32L20 37.5V40H4V37.5L9.5 32L4 26.5V24Z"
                        fill="#00B5D8"
                      />
                      {/* Bottom-Right: Purple Diagonal X-Cross + 4 Dots */}
                      <path
                        d="M25.5 24L32 30.5L38.5 24L40 25.5L33.5 32L40 38.5L38.5 40L32 33.5L25.5 40L24 38.5L30.5 32L24 25.5L25.5 24Z"
                        fill="#7C3AED"
                      />
                      <circle cx="32" cy="25.8" r="1.5" fill="#7C3AED" />
                      <circle cx="32" cy="38.2" r="1.5" fill="#7C3AED" />
                      <circle cx="25.8" cy="32" r="1.5" fill="#7C3AED" />
                      <circle cx="38.2" cy="32" r="1.5" fill="#7C3AED" />
                    </svg>
                    <h4 className="text-xl sm:text-[21px] font-black text-[#0B1E33] leading-[1.2]">
                      PMI® Authorized
                      <br />
                      Training Partner
                    </h4>
                  </div>
                  <p className="text-sm sm:text-[15px] text-slate-600 font-medium leading-relaxed">
                    Train with a trusted, PMI® authorized training partner.
                  </p>
                </div>

                {/* Bottom Card: 35 Contact Hours (Scaled Up to Match & Fill Space Cleanly) */}
                <div className="flex-1 bg-[#EEF5FF] rounded-3xl border border-blue-100/90 p-6 sm:p-7 shadow-2xs text-left flex flex-col justify-center space-y-3.5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0 shadow-xs">
                      <Award size={34} strokeWidth={2.2} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xl sm:text-[21px] font-black text-[#0B1E33] leading-tight">
                        35 Contact Hours
                      </h4>
                      <p className="text-sm sm:text-[15px] text-slate-600 font-medium leading-snug">
                        Meet the {courseAcronym} eligibility requirement.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CURRICULUM */}
          {activeTab === "curriculum" && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs text-left space-y-4">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">
                  {courseAcronym} Course Curriculum &amp; Modules
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Aligned with the latest PMBOK® 8th Edition and Exam Content Outline.
                </p>
              </div>
              <div className="space-y-3">
                {curriculumList.map((mod, midx) => {
                  const isOpen = !!expandedModules[midx];
                  return (
                    <div key={midx} className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedModules((p) => ({ ...p, [midx]: !p[midx] }))}
                        className="w-full flex items-center justify-between p-4 text-left font-black text-xs sm:text-sm text-[#0B1E33] cursor-pointer"
                      >
                        <span>Module {midx + 1}: {mod.title}</span>
                        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                      {isOpen && mod.lessons && (
                        <div className="px-5 pb-4 pt-2 text-xs text-slate-600 space-y-2 border-t border-slate-100 bg-white">
                          {mod.lessons.map((les, lidx) => (
                            <div key={lidx} className="flex items-center gap-2.5 font-semibold">
                              <CheckCircle2 size={14} className="text-[#0066FF] shrink-0" />
                              <span>{les}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: WHAT'S INCLUDED */}
          {activeTab === "included" && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs text-left space-y-4">
              <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">
                What&apos;s Included in Your {courseAcronym} Bootcamp
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-bold text-slate-700">
                {[
                  "35 Contact Hours / PDUs Official Certificate",
                  "PMI® Authorized Training Materials & Digital Kit",
                  "5 Full-Length Simulated Practice Exams (1,000+ Qs)",
                  "Step-by-Step Exam Application & Audit Support",
                  "Lifetime Access to Recorded Live Sessions & LMS",
                  "Post-Training 1-on-1 Mentor Doubt Clearing",
                  "Real-World Case Studies & Templates",
                  "100% First-Attempt Pass Assurance Support*"
                ].map((benefit, bidx) => (
                  <div key={bidx} className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#F5F9FF] border border-blue-100">
                    <CheckCircle2 size={16} className="text-[#10B981] shrink-0 mt-0.5" />
                    <span className="leading-snug">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: INSTRUCTOR */}
          {activeTab === "instructor" && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs text-left flex flex-col sm:flex-row items-center gap-6">
              <img
                src="/images/about_us_professionals.jpg"
                alt="Lead PMI Instructor"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-blue-100 shrink-0"
              />
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-blue-50 text-[#0066FF] text-[10px] font-black uppercase tracking-wider">
                  PMI® Authorized Senior Instructor
                </span>
                <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">
                  Learn from Certified Industry Practitioners
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                  Our {courseAcronym} instructors bring 15+ years of real-world enterprise project leadership experience across Fortune 500 programs and are officially badged PMI® Authorized Training Partner instructors.
                </p>
              </div>
            </div>
          )}

          {/* TAB 5: REVIEWS */}
          {activeTab === "reviews" && (
            <div className="grid sm:grid-cols-2 gap-4">
              {learnerReviews.map((rev, rIdx) => (
                <div key={rIdx} className="bg-white rounded-2xl border border-slate-200/80 p-5 text-left space-y-3 shadow-2xs">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="flex h-4.5 w-4.5 items-center justify-center rounded-xs bg-[#00B67A] text-white text-[10px] font-bold">
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 font-medium italic leading-relaxed">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                  <p className="text-xs font-black text-[#0B1E33]">
                    {rev.name} <span className="font-semibold text-slate-500">— {rev.role}</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: FAQS */}
          {activeTab === "faqs" && (
            <div className="grid md:grid-cols-2 gap-3.5 items-start">
              {courseFaqs.map((faq, idx) => {
                const isOpen = !!expandedFaqs[idx];
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaqs((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className="w-full flex items-center justify-between px-5 py-3.5 text-left font-extrabold text-xs sm:text-sm text-[#0B1E33] cursor-pointer"
                    >
                      <span className="pr-3">{faq.q}</span>
                      <span className="text-[#0066FF] font-black text-base shrink-0">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-2 border-t border-slate-100 bg-[#F8FAFC] text-xs text-slate-600 font-medium leading-relaxed text-left">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          4. WHAT OUR LEARNERS SAY + COURSE DETAILS AT A GLANCE (2 Side-by-Side Cards)
          ==================================================================== */}
      <section className="py-4 px-4 md:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 6 Cols: What Our Learners Say Carousel Card */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs text-left flex flex-col justify-between space-y-4">
            <h3 className="text-base sm:text-lg font-black text-[#0B1E33]">
              What Our Learners Say
            </h3>

            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() =>
                  setReviewIdx((prev) => (prev - 1 + learnerReviews.length) % learnerReviews.length)
                }
                aria-label="Previous Review"
                className="w-8 h-8 rounded-full border border-slate-200 hover:border-[#0066FF] text-slate-500 hover:text-[#0066FF] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeReview.avatar}
                  alt={activeReview.name}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-blue-100 shrink-0"
                />
                <div className="space-y-2 min-w-0">
                  <p className="text-xs sm:text-[13px] text-slate-600 font-medium italic leading-relaxed">
                    &ldquo;{activeReview.quote}&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className="flex h-4 w-4 items-center justify-center rounded-xs bg-[#00B67A] text-white text-[9px] font-bold"
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <div className="text-xs">
                      <span className="font-black text-[#0B1E33]">{activeReview.name}</span>
                      <span className="block sm:inline sm:ml-1.5 text-[11px] text-slate-500 font-semibold">
                        {activeReview.role}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReviewIdx((prev) => (prev + 1) % learnerReviews.length)}
                aria-label="Next Review"
                className="w-8 h-8 rounded-full border border-slate-200 hover:border-[#0066FF] text-slate-500 hover:text-[#0066FF] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Pagination Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {learnerReviews.map((_, dIdx) => (
                <button
                  key={dIdx}
                  type="button"
                  onClick={() => setReviewIdx(dIdx)}
                  aria-label={`Review ${dIdx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    reviewIdx === dIdx ? "w-5 bg-[#0066FF]" : "w-2 bg-slate-300"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right 6 Cols: Course Details at a Glance Card */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs text-left flex flex-col justify-between space-y-4">
            <h3 className="text-base sm:text-lg font-black text-[#0B1E33]">
              Course Details at a Glance
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 items-center">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF5FF] text-[#0066FF] flex items-center justify-center shrink-0">
                  <Laptop size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-[#0B1E33]">Training Format</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    In-Person, Live Online, Self-Paced
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF5FF] text-[#0066FF] flex items-center justify-center shrink-0">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-[#0B1E33]">Duration</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {currentCourse.duration || "4 Days"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF5FF] text-[#0066FF] flex items-center justify-center shrink-0">
                  <Clock size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-[#0B1E33]">Contact Hours</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">35</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF5FF] text-[#0066FF] flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-[#0B1E33]">Exam</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {courseAcronym} (PMI®)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. NEED TRAINING FOR YOUR TEAM? (Corporate Banner)
          ==================================================================== */}
      <section className="py-5 px-4 md:px-6 pb-10">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-r from-[#E9F2FF] via-[#F1F7FF] to-[#E6F0FF] border border-blue-100 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about_us_professionals.jpg"
                alt="Corporate Training Team"
                className="w-full sm:w-44 h-36 sm:h-28 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
              />
              <div className="space-y-1.5 max-w-lg">
                <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">
                  Need Training for Your Team?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                  Customized {courseAcronym} training for organizations with flexible delivery and group pricing.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 w-full sm:w-auto sm:min-w-[290px] shrink-0">
              <Link
                href="/corporate-training"
                className="w-full py-3 px-6 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
              >
                <span>Request a Corporate Training Proposal</span>
                <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={() => openModal(`Schedule a Corporate Callback - ${displayCourseTitle}`)}
                className="w-full py-2.5 px-6 rounded-xl bg-white hover:bg-blue-50/50 border border-blue-200 text-[#0066FF] font-extrabold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone size={14} />
                <span>Schedule a Callback</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer siteSettings={siteSettings} />
    </div>
  );
}
