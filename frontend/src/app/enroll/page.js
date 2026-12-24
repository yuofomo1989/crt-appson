"use client";

import React, { useState, useEffect, Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Clock,
  Calendar,
  CheckCircle2,
  Phone,
  Play,
  Award,
  GraduationCap,
  Users,
  Globe,
  MapPin,
  RefreshCw,
  ShoppingCart,
  Headphones,
  Search,
  Laptop,
  Building2,
  ArrowRight,
  ChevronRight,
  BarChart3,
  CreditCard,
  Infinity as InfinityIcon
} from "lucide-react";

import initialCourses from "@/data/courses_db.json";
import initialSchedules from "@/data/schedules_db.json";
import initialSiteSettings from "@/data/site_settings_db.json";

const openModal = (title = "Book a Free Consultation") => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("openConsultationModal", { detail: { title } }));
  }
};

function EnrollContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedCountry, setSelectedCountry] = useState("United States");
  const [selectedCity, setSelectedCity] = useState("New York, NY");
  const [selectedCourse, setSelectedCourse] = useState("All Courses");
  const [selectedCourseSlug, setSelectedCourseSlug] = useState("pmp-certification");
  const [selectedFormat, setSelectedFormat] = useState("All Formats");
  const [selectedDateRange, setSelectedDateRange] = useState("All Dates");
  const [selectedMonthTab, setSelectedMonthTab] = useState("December 2026");
  const [selectedAvailabilityFilter, setSelectedAvailabilityFilter] = useState("All Classes");
  const [activeTab, setActiveTab] = useState("live"); // "live" | "self" | "inperson"
  const [showAllLive, setShowAllLive] = useState(true);
  const [showAllInPerson, setShowAllInPerson] = useState(true);

  const [coursesList, setCoursesList] = useState(initialCourses || []);
  const [dbSchedules, setDbSchedules] = useState([]);
  const [schedulesLoaded, setSchedulesLoaded] = useState(false);
  const [siteSettings, setSiteSettings] = useState(initialSiteSettings || {});

  useEffect(() => {
    const urlCourse = searchParams.get("course");
    if (urlCourse) {
      setSelectedCourse(urlCourse);
    }
    const urlSlug = searchParams.get("slug");
    if (urlSlug) {
      setSelectedCourseSlug(urlSlug);
    }
    const urlCity = searchParams.get("city");
    if (urlCity) {
      setSelectedCity(urlCity);
    }
    const urlMonth = searchParams.get("month");
    if (urlMonth) {
      setSelectedMonthTab(urlMonth);
      setSelectedDateRange(urlMonth);
    }
    const urlFormat = searchParams.get("format");
    if (urlFormat) {
      const fmt = urlFormat.toLowerCase();
      if (fmt.includes("self") || fmt.includes("paced")) {
        setActiveTab("self");
        setSelectedFormat("Self Learning");
      } else if (fmt.includes("person") || fmt.includes("classroom") || fmt === "in_person") {
        setActiveTab("inperson");
        setSelectedFormat("In-Person");
      } else if (fmt.includes("online") || fmt.includes("virtual") || fmt === "live_online") {
        setActiveTab("live");
        setSelectedFormat("Live Online");
      }
      setTimeout(() => scrollToSection("monthly-batch-calendar"), 250);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
      try {
        const [sRes, cRes, setRes] = await Promise.all([
          fetch(`${apiUrl}/schedules`).then(r => r.json()).catch(() => ({})),
          fetch(`${apiUrl}/courses`).then(r => r.json()).catch(() => ({})),
          fetch(`${apiUrl}/settings/`).then(r => r.json()).catch(() => null)
        ]);

        if (sRes && sRes.status === "success" && Array.isArray(sRes.data) && sRes.data.length > 0) {
          setDbSchedules(sRes.data);
        } else {
          setDbSchedules(initialSchedules || []);
        }
        if (cRes && cRes.status === "success" && Array.isArray(cRes.data) && cRes.data.length > 0) {
          setCoursesList(cRes.data);
        }
        if (setRes && setRes.status === "success" && setRes.data) {
          setSiteSettings(setRes.data);
        }
      } catch (err) {
        setDbSchedules(initialSchedules || []);
      } finally {
        setSchedulesLoaded(true);
      }
    };
    fetchData();
  }, []);

  const getAcronym = (title = "") => {
    const t = title.toUpperCase();
    if (t.includes("PMP")) return "PMP®";
    if (t.includes("CAPM")) return "CAPM®";
    if (t.includes("GREEN BELT")) return "LSSGB®";
    if (t.includes("BLACK BELT")) return "LSSBB®";
    if (t.includes("PMI-ACP") || t.includes("PMI ACP")) return "PMI-ACP®";
    if (t.includes("CISSP")) return "CISSP®";
    if (t.includes("CISA")) return "CISA®";
    if (t.includes("CISM")) return "CISM®";
    if (t.includes("ITIL")) return "ITIL® 4";
    if (t.includes("PGMP")) return "PgMP®";
    if (t.includes("CBAP")) return "CBAP®";
    if (t.includes("DEVOPS")) return "DevOps";
    if (t.includes("SALESFORCE")) return "SFDC";
    return title.split(" ")[0] || "CERT";
  };

  // Dynamic schedule filtering
  const filteredSchedules = React.useMemo(() => {
    return dbSchedules.filter((s) => {
      const matchCourse =
        !selectedCourse ||
        selectedCourse === "All Courses" ||
        (s.course_title &&
          (s.course_title.toLowerCase().trim() === selectedCourse.toLowerCase().trim() ||
            selectedCourse.toLowerCase().includes(s.course_title.toLowerCase().trim()) ||
            s.course_title.toLowerCase().includes(selectedCourse.toLowerCase().trim())));

      const isOnlineFormat =
        !s.format ||
        s.format.toLowerCase().includes("online") ||
        s.format.toLowerCase().includes("virtual");

      const matchCountry =
        !selectedCountry ||
        selectedCountry === "All Countries" ||
        isOnlineFormat ||
        (s.country && s.country.toLowerCase().trim() === selectedCountry.toLowerCase().trim());

      const matchCity =
        !selectedCity ||
        selectedCity === "All Cities" ||
        isOnlineFormat ||
        (s.city && s.city.toLowerCase().includes(selectedCity.split(",")[0].toLowerCase().trim()));

      return matchCourse && matchCountry && matchCity;
    });
  }, [dbSchedules, selectedCourse, selectedCountry, selectedCity]);

  // Distinct Live Online classes (prioritizing PMP, CAPM, LSSGB, CISSP, PMI-ACP, etc. so variety is shown by default)
  const liveOnlineList = React.useMemo(() => {
    const rawOnline = filteredSchedules.filter((s) => {
      if (!s.format) return true;
      const fmt = s.format.toLowerCase();
      return fmt.includes("online") || fmt.includes("virtual");
    });

    if (selectedCourse !== "All Courses") {
      const seenKeys = new Set();
      return rawOnline.filter((s) => {
        const key = `${(s.course_title || "").toLowerCase()}|${s.date_range || s.batch_date || ""}|${s.time || ""}`;
        if (seenKeys.has(key)) return false;
        seenKeys.add(key);
        return true;
      });
    }

    // Group distinct courses first so top rows match Reference Image 4 (PMP®, CAPM®, LSSGB®, etc.)
    const priorityKeywords = ["pmp certification", "capm", "green belt", "cissp", "pmi agile", "itil", "cisa", "devops", "salesforce", "pgmp", "cbap", "project+"];
    const picked = [];
    const usedIds = new Set();

    for (const kw of priorityKeywords) {
      const found = rawOnline.find(
        (s) => !usedIds.has(s.id) && (s.course_title || "").toLowerCase().includes(kw) && !(s.course_title || "").toLowerCase().includes("plus")
      );
      if (found) {
        usedIds.add(found.id);
        picked.push(found);
      }
    }

    for (const s of rawOnline) {
      if (picked.length >= 12) break;
      if (!usedIds.has(s.id)) {
        usedIds.add(s.id);
        picked.push(s);
      }
    }

    return picked;
  }, [filteredSchedules, selectedCourse]);

  // In-Person Classroom classes
  const inPersonList = React.useMemo(() => {
    const rawInPerson = filteredSchedules.filter((s) => {
      if (!s.format) return false;
      const fmt = s.format.toLowerCase();
      return fmt.includes("person") || (fmt.includes("classroom") && !fmt.includes("online"));
    });

    if (rawInPerson.length > 0) return rawInPerson;

    // Fallback curated In-Person batches matching Reference Image 4 if filter returns none
    return [
      {
        id: "ip-1",
        course_title: "PMP® Certification Training",
        subtitle: "Classroom Training – New York, NY",
        city: "New York, NY",
        venue: "Midtown Training Center",
        date_range: "Nov 03 – Nov 06, 2026",
        day: "Tue – Fri",
        time: "9:00 AM – 5:00 PM",
        duration: "4 Days",
        contact_hours: "35 Contact Hours",
        price: 1799,
        seats_left: 7,
        status: "Open"
      },
      {
        id: "ip-2",
        course_title: "Lean Six Sigma Black Belt",
        subtitle: "Classroom Training – Chicago, IL",
        city: "Chicago, IL",
        venue: "Downtown Training Center",
        date_range: "Nov 17 – Nov 20, 2026",
        day: "Tue – Fri",
        time: "9:00 AM – 5:00 PM",
        duration: "4 Days",
        contact_hours: "32 Contact Hours",
        price: 2749,
        seats_left: 3,
        status: "Filling Fast"
      }
    ];
  }, [filteredSchedules]);

  // 3 Self-Learning Featured Programs matching Reference Image 4
  const selfLearningCards = [
    {
      title: "PMP® Self-Paced Training",
      slug: "pmp-certification-training",
      price: 699,
      bullets: [
        "On-demand video lessons",
        "Practice exams & mock tests",
        "Downloadable study materials"
      ],
      screenType: "video"
    },
    {
      title: "CAPM® Self-Paced Training",
      slug: "capm-certification-training",
      price: 499,
      bullets: [
        "Self-paced learning modules",
        "Chapter quizzes & practice tests",
        "Certificate of completion"
      ],
      screenType: "chart"
    },
    {
      title: "ITIL® 4 Foundation Self-Paced",
      slug: "itil-4-foundation-certification-training",
      price: 599,
      bullets: [
        "Official ITIL® 4 aligned content",
        "Practice exams & study guides",
        "Lifetime access & updates"
      ],
      screenType: "itil"
    }
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAddToCart = (courseName, format, price, date, location = "Online Virtual Classroom") => {
    const cartItem = {
      course: courseName,
      title: courseName,
      format: format,
      price: price,
      date: date,
      location: location
    };
    if (typeof window !== "undefined") {
      localStorage.setItem("cp_cart", JSON.stringify(cartItem));
      window.dispatchEvent(new Event("cartUpdated"));
      router.push("/checkout/");
    }
  };

  const handleResetFilters = () => {
    setSelectedCountry("United States");
    setSelectedCity("All Cities");
    setSelectedCourse("All Courses");
    setSelectedFormat("All Formats");
    setSelectedDateRange("All Dates");
  };

  const badgeThemes = [
    "bg-blue-50 text-[#0066FF] border-blue-200",
    "bg-emerald-50 text-emerald-700 border-emerald-200",
    "bg-purple-50 text-purple-700 border-purple-200",
    "bg-orange-50 text-[#FF6B00] border-orange-200"
  ];

  const displayedLiveOnline = showAllLive ? liveOnlineList.slice(0, 12) : liveOnlineList.slice(0, 3);
  const displayedInPerson = showAllInPerson ? inPersonList.slice(0, 8) : inPersonList.slice(0, 2);

  return (
    <div className="min-h-screen bg-[#F4F7FB] font-sans antialiased text-slate-800">
      <Navbar siteSettings={siteSettings} />

      {/* ====================================================================
          1. BREADCRUMB + CORPORATE HERO + 5-ITEM STATS STRIP (Image 4 Match)
          ==================================================================== */}
      <section className="relative bg-gradient-to-b from-[#EBF3FF] via-[#F5F9FF] to-[#F4F7FB] pt-3 pb-4 px-4 md:px-6 overflow-hidden">
        {/* Decorative right blue/orange angled accent */}
        <div className="hidden lg:block absolute top-0 right-0 w-[38%] h-full bg-gradient-to-bl from-[#0052CC]/15 via-[#FF6B00]/10 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb */}
          <nav className="text-[11px] text-slate-500 font-semibold flex items-center gap-1.5 pb-2.5">
            <Link href="/" className="text-[#0066FF] hover:underline font-bold">Home</Link>
            <ChevronRight size={12} className="text-slate-400" />
            <span className="text-slate-700 font-bold">Schedule &amp; Enroll</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Column (6 Cols) */}
            <div className="order-2 lg:order-1 lg:col-span-6 space-y-4 text-left pb-4">
              <span className="inline-block px-3.5 py-1 rounded-full bg-blue-100/90 text-[#0066FF] text-[10px] font-black uppercase tracking-wider">
                TRAINING SCHEDULE
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-[#0B1E33] tracking-tight leading-[1.1]">
                Schedule &amp; <span className="text-[#FF6B00]">Enroll</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-lg">
                Choose your preferred certification, training format, and date to take the next step toward your career goals.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/certifications"
                  className="px-7 py-3.5 rounded-full bg-[#FF6B00] hover:bg-orange-600 font-bold text-white text-xs sm:text-sm shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2"
                >
                  <span>Browse All Courses</span>
                  <ArrowRight size={15} />
                </Link>

                <button
                  type="button"
                  onClick={() => openModal("Talk to a Training Advisor")}
                  className="px-6 py-3.5 rounded-full bg-white hover:bg-blue-50/50 font-bold text-[#0066FF] text-xs sm:text-sm border border-[#0066FF]/40 shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Headphones size={15} className="text-[#0066FF]" />
                  <span>Talk to an Advisor</span>
                </button>
              </div>

              {/* Trustpilot Review Strip */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-semibold text-gray-700">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="flex h-5 w-5 items-center justify-center rounded-xs bg-[#00B67A] text-white text-[11px] font-bold">
                      ★
                    </span>
                  ))}
                </div>
                <span className="font-bold text-gray-800">4.8/5</span>
                <span className="text-gray-300">|</span>
                <span className="text-[#0066FF] font-bold">1,500+ Reviews on</span>
                <span className="flex items-center gap-1 font-bold text-gray-900">
                  <span className="text-[#00B67A]">★</span> Trustpilot
                </span>
              </div>
            </div>

            {/* Right Column (6 Cols): Woman with Laptop + New Batches Every Week Floating Badge */}
            <div className="order-1 lg:order-2 lg:col-span-6 relative flex items-center justify-center lg:justify-end">
              <div className="relative w-full max-w-[540px]">
                <div className="rounded-3xl overflow-hidden shadow-xl border border-white/60 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/contact_agent_clean.jpg?v=2"
                    alt="Schedule and Enroll Live Batches"
                    className="w-full h-[270px] sm:h-[310px] object-cover object-top"
                  />
                </div>

                {/* Top-Right Floating Blue Pill Badge: New Batches Every Week */}
                <div className="absolute -top-3 right-2 sm:right-4 bg-[#0066FF] text-white px-5 py-3 rounded-2xl shadow-xl shadow-blue-600/30 border border-white/30 flex items-center gap-3 z-20">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <Calendar size={22} className="text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm sm:text-base font-black leading-tight">New Batches<br />Every Week</p>
                    <p className="text-[10px] text-blue-100 font-semibold mt-0.5">Live Online • In-Person • Self Learning</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Item Stats Strip Underneath Hero */}
          <div className="mt-3 bg-white border border-slate-200/80 rounded-2xl shadow-sm py-3.5 px-4 sm:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 items-center lg:divide-x lg:divide-slate-100">
              <div className="flex items-center gap-3 lg:pr-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0066FF]">
                  <GraduationCap size={22} />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-[#0B1E33] text-sm sm:text-base leading-tight">98.23%</h4>
                  <p className="text-[11px] text-slate-500 font-semibold">Average Pass Rate</p>
                </div>
              </div>

              <div className="flex items-center gap-3 lg:px-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0066FF]">
                  <Globe size={22} />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-[#0B1E33] text-sm sm:text-base leading-tight">120+</h4>
                  <p className="text-[11px] text-slate-500 font-semibold">Cities Worldwide</p>
                </div>
              </div>

              <div className="flex items-center gap-3 lg:px-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0066FF]">
                  <Users size={22} />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-[#0B1E33] text-sm sm:text-base leading-tight">50,000+</h4>
                  <p className="text-[11px] text-slate-500 font-semibold">Professionals Trained</p>
                </div>
              </div>

              <div className="flex items-center gap-3 lg:px-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0066FF]">
                  <Calendar size={22} />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-[#0B1E33] text-sm sm:text-base leading-tight">15+</h4>
                  <p className="text-[11px] text-slate-500 font-semibold">Years of Excellence</p>
                </div>
              </div>

              <div className="flex items-center gap-3 lg:pl-4 col-span-2 sm:col-span-1">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0066FF]">
                  <BarChart3 size={22} />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-[#0B1E33] text-sm sm:text-base leading-tight">200+</h4>
                  <p className="text-[11px] text-slate-500 font-semibold">Corporate Clients</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ====================================================================
          MAIN CONTENT CONTAINER
          ==================================================================== */}
      <main className="max-w-7xl mx-auto px-4 py-4 md:px-6 space-y-5">

        {/* ====================================================================
            1B. FULL MONTHLY BATCH SCHEDULE & CALENDAR (Opened via "Show More Dates")
            ==================================================================== */}
        {(() => {
          const activeCourseName =
            selectedCourse && selectedCourse !== "All Courses"
              ? selectedCourse
              : "PMP® Certification Exam Preparation Training";
          const activeAcronym = getAcronym(activeCourseName);
          const activeCourseObj =
            coursesList.find((c) => {
              const titleNorm = (c.title || "").toLowerCase().replace(/[®™]/g, "").trim();
              const selNorm = (selectedCourse || "").toLowerCase().replace(/[®™]/g, "").trim();
              if (selectedCourse && selectedCourse !== "All Courses") {
                return titleNorm === selNorm || titleNorm.includes(selNorm) || selNorm.includes(titleNorm);
              }
              if (selectedCourseSlug && c.slug === selectedCourseSlug) return true;
              return false;
            }) ||
            coursesList[0] ||
            {};

          const liveOnlinePrice = Number(activeCourseObj.price || 999);
          const inPersonPrice = Number(activeCourseObj.in_person_price || liveOnlinePrice + 800);
          const selfLearningPrice = Number(activeCourseObj.self_price || 699);

          const isSelfLearningMode = activeTab === "self" || selectedFormat === "Self Learning";
          const isInPersonMode =
            !isSelfLearningMode && (activeTab === "inperson" || selectedFormat === "In-Person");
          const activeCityName =
            !selectedCity || selectedCity === "All Cities" ? "All Cities" : selectedCity;
          const activePrice = isSelfLearningMode
            ? selfLearningPrice
            : isInPersonMode
            ? inPersonPrice
            : liveOnlinePrice;

          const fallbackMonthlyCatalog = {
            "December 2026": [
              { week: "Week 1", dates: "Dec 01 – Dec 04, 2026", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Sold Out", statusType: "sold_out" },
              { week: "Week 1 (Weekend)", dates: "Dec 05 – Dec 20, 2026", days: "Sat – Sun (3 Weekends)", track: "Weekend (Sat–Sun)", time: "9:00 AM – 4:00 PM", tz: "Eastern Time (ET)", duration: "6 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2", dates: "Dec 07 – Dec 10, 2026", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Sold Out", statusType: "sold_out" },
              { week: "Week 2", dates: "Dec 08 – Dec 11, 2026", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2 (Evening)", dates: "Dec 07 – Dec 18, 2026", days: "Mon – Fri (2 Weeks)", track: "Evening Track", time: "6:00 PM – 9:30 PM", tz: "Eastern Time (ET)", duration: "10 Evenings", hours: "35 Contact Hours", seats: "Limited Seats", statusType: "fast" },
              { week: "Week 3", dates: "Dec 14 – Dec 17, 2026", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "4 Seats Left", statusType: "fast" },
              { week: "Week 3", dates: "Dec 15 – Dec 18, 2026", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Filling Fast", statusType: "fast" },
              { week: "Week 4", dates: "Dec 21 – Dec 24, 2026", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 5", dates: "Dec 28 – Dec 31, 2026", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" }
            ],
            "January 2027": [
              { week: "Week 1", dates: "Jan 05 – Jan 08, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Sold Out", statusType: "sold_out" },
              { week: "Week 1 (Weekend)", dates: "Jan 09 – Jan 24, 2027", days: "Sat – Sun (3 Weekends)", track: "Weekend (Sat–Sun)", time: "9:00 AM – 4:00 PM", tz: "Eastern Time (ET)", duration: "6 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2", dates: "Jan 11 – Jan 14, 2027", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2", dates: "Jan 12 – Jan 15, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2 (Evening)", dates: "Jan 11 – Jan 22, 2027", days: "Mon – Fri (2 Weeks)", track: "Evening Track", time: "6:00 PM – 9:30 PM", tz: "Eastern Time (ET)", duration: "10 Evenings", hours: "35 Contact Hours", seats: "Limited Seats", statusType: "fast" },
              { week: "Week 3", dates: "Jan 19 – Jan 22, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Filling Fast", statusType: "fast" },
              { week: "Week 4", dates: "Jan 25 – Jan 28, 2027", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 4", dates: "Jan 26 – Jan 29, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" }
            ],
            "February 2027": [
              { week: "Week 1", dates: "Feb 02 – Feb 05, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Sold Out", statusType: "sold_out" },
              { week: "Week 1 (Weekend)", dates: "Feb 06 – Feb 21, 2027", days: "Sat – Sun (3 Weekends)", track: "Weekend (Sat–Sun)", time: "9:00 AM – 4:00 PM", tz: "Eastern Time (ET)", duration: "6 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2", dates: "Feb 09 – Feb 12, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2 (Evening)", dates: "Feb 08 – Feb 19, 2027", days: "Mon – Fri (2 Weeks)", track: "Evening Track", time: "6:00 PM – 9:30 PM", tz: "Eastern Time (ET)", duration: "10 Evenings", hours: "35 Contact Hours", seats: "Limited Seats", statusType: "fast" },
              { week: "Week 3", dates: "Feb 16 – Feb 19, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Filling Fast", statusType: "fast" },
              { week: "Week 4", dates: "Feb 22 – Feb 25, 2027", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" }
            ],
            "March 2027": [
              { week: "Week 1", dates: "Mar 02 – Mar 05, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Sold Out", statusType: "sold_out" },
              { week: "Week 1 (Weekend)", dates: "Mar 06 – Mar 21, 2027", days: "Sat – Sun (3 Weekends)", track: "Weekend (Sat–Sun)", time: "9:00 AM – 4:00 PM", tz: "Eastern Time (ET)", duration: "6 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 2", dates: "Mar 09 – Mar 12, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 3", dates: "Mar 16 – Mar 19, 2027", days: "Tue – Fri", track: "Weekday (Tue–Fri)", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Limited Seats", statusType: "fast" },
              { week: "Week 4", dates: "Mar 22 – Mar 25, 2027", days: "Mon – Thu", track: "Mon–Thu Bootcamp", time: "9:00 AM – 5:00 PM", tz: "Eastern Time (ET)", duration: "4 Days", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" },
              { week: "Week 4 (Evening)", dates: "Mar 15 – Mar 26, 2027", days: "Mon – Fri (2 Weeks)", track: "Evening Track", time: "6:00 PM – 9:30 PM", tz: "Eastern Time (ET)", duration: "10 Evenings", hours: "35 Contact Hours", seats: "Registration Open", statusType: "open" }
            ]
          };

          const monthLongMap = {
            jan: "January", feb: "February", mar: "March", apr: "April",
            may: "May", jun: "June", jul: "July", aug: "August",
            sep: "September", oct: "October", nov: "November", dec: "December"
          };
          const extractMonthLabel = (sch) => {
            const rawDate = String(sch.start_date || sch.batch_date || sch.date_range || "");
            const isoMatch = rawDate.match(/(\d{4})-(\d{2})-\d{2}/);
            if (isoMatch) {
              const dt = new Date(`${isoMatch[1]}-${isoMatch[2]}-01T00:00:00`);
              if (!isNaN(dt.getTime())) {
                return dt.toLocaleString("en-US", { month: "long", year: "numeric" });
              }
            }
            const txtMatch = rawDate.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b.*?(\d{4})/i);
            if (txtMatch) {
              const mKey = txtMatch[1].slice(0, 3).toLowerCase();
              return `${monthLongMap[mKey] || "Upcoming"} ${txtMatch[2]}`;
            }
            return "Upcoming Batches";
          };

          const normStr = (v) => String(v || "").toLowerCase().replace(/[®™]/g, "").trim();
          const courseMatchedDb = dbSchedules.filter((s) => {
            const sTitle = normStr(s.course_title);
            const tNorm = normStr(activeCourseName);
            const cTitle = normStr(activeCourseObj.title);
            const matchByCourse =
              sTitle === tNorm ||
              sTitle === cTitle ||
              (tNorm && (sTitle.includes(tNorm) || tNorm.includes(sTitle))) ||
              (activeCourseObj.id && s.course_id === activeCourseObj.id) ||
              (selectedCourseSlug && s.course_slug === selectedCourseSlug);
            if (!matchByCourse) return false;

            const fmt = String(s.format || "").toLowerCase();
            const isOnlineBatch = fmt.includes("online") || fmt.includes("virtual") || !fmt;
            const isInPersonBatch = fmt.includes("person") || (!isOnlineBatch && fmt.includes("classroom"));
            if (isInPersonMode) {
              if (!isInPersonBatch) return false;
              if (activeCityName && activeCityName !== "All Cities") {
                const cityPrefix = activeCityName.split(",")[0].toLowerCase().trim();
                return String(s.city || "").toLowerCase().includes(cityPrefix);
              }
              return true;
            }
            return isOnlineBatch;
          });

          const inPersonAllForCourse = dbSchedules.filter((s) => {
            const sTitle = normStr(s.course_title);
            const tNorm = normStr(activeCourseName);
            const cTitle = normStr(activeCourseObj.title);
            const matchByCourse =
              sTitle === tNorm ||
              sTitle === cTitle ||
              (tNorm && (sTitle.includes(tNorm) || tNorm.includes(sTitle))) ||
              (activeCourseObj.id && s.course_id === activeCourseObj.id) ||
              (selectedCourseSlug && s.course_slug === selectedCourseSlug);
            if (!matchByCourse) return false;
            const fmt = String(s.format || "").toLowerCase();
            const isOnlineBatch = fmt.includes("online") || fmt.includes("virtual") || !fmt;
            return fmt.includes("person") || (!isOnlineBatch && fmt.includes("classroom"));
          });

          const effectiveCourseMatchedDb =
            isInPersonMode && courseMatchedDb.length === 0 && inPersonAllForCourse.length > 0
              ? inPersonAllForCourse
              : courseMatchedDb;

          const inPersonCitiesForCourse = Array.from(
            new Set([
              "All Cities",
              ...inPersonAllForCourse.map((s) => s.city).filter(Boolean),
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
            ])
          );

          const formatReadableDate = (raw) => {
            const str = String(raw || "").trim();
            const m = str.match(/^(\d{4})-(\d{2})-(\d{2})\s*(?:to|-|–)\s*(\d{4})-(\d{2})-(\d{2})$/i);
            if (!m) return str;
            const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const m1 = months[parseInt(m[2], 10) - 1] || "Jan";
            const m2 = months[parseInt(m[5], 10) - 1] || "Jan";
            if (m[1] === m[4] && m1 === m2) return `${m1} ${m[3]} – ${m[6]}, ${m[1]}`;
            if (m[1] === m[4]) return `${m1} ${m[3]} – ${m2} ${m[6]}, ${m[1]}`;
            return `${m1} ${m[3]}, ${m[1]} – ${m2} ${m[6]}, ${m[4]}`;
          };

          const extractBadgeParts = (formattedDate) => {
            const m = String(formattedDate || "").match(/([A-Za-z]{3})\s+(\d{1,2})/);
            if (m) return { month: m[1].toUpperCase(), day: m[2].padStart(2, "0") };
            return { month: "OPEN", day: "01" };
          };

          const liveMonthlyCatalog = {};
          const seenCalendarKeys = new Set();
          effectiveCourseMatchedDb.forEach((s) => {
            const batchDates = formatReadableDate(s.date_range || s.batch_date || "Upcoming Dates");
            const badgeParts = extractBadgeParts(batchDates);
            const batchTime = s.time || (s.start_time && s.end_time ? `${s.start_time} – ${s.end_time}` : "9:00 AM – 5:00 PM");
            const batchCity = s.city || activeCityName;
            const dedupeKey = isInPersonMode
              ? `${batchDates}|${batchTime}|${batchCity}`
              : `${batchDates}|${batchTime}|live`;
            if (seenCalendarKeys.has(dedupeKey)) return;
            seenCalendarKeys.add(dedupeKey);

            const mLabel = extractMonthLabel(s);
            if (!liveMonthlyCatalog[mLabel]) liveMonthlyCatalog[mLabel] = [];
            const rawStatus = String(s.status || s.batch_status || "Open");
            const sLower = rawStatus.toLowerCase();
            const seatsNum = Number(s.seats_left ?? 8);
            const statusType =
              sLower.includes("sold") || seatsNum === 0
                ? "sold_out"
                : sLower.includes("fast") || sLower.includes("limit") || (seatsNum > 0 && seatsNum <= 5)
                ? "fast"
                : "open";
            const seatsLabel =
              statusType === "sold_out"
                ? "Sold Out"
                : sLower.includes("open") && seatsNum > 0 && seatsNum <= 8
                ? `${seatsNum} Seats Left`
                : rawStatus;

            liveMonthlyCatalog[mLabel].push({
              id: s.id,
              week: s.day_type || s.label || "Scheduled Batch",
              dates: batchDates,
              badgeMonth: badgeParts.month,
              badgeDay: badgeParts.day,
              days: s.day || s.day_type || "Weekdays",
              track: s.format || (isInPersonMode ? "In-Person Classroom" : "Live Online Classroom"),
              time: s.time || (s.start_time && s.end_time ? `${s.start_time} – ${s.end_time}` : "9:00 AM – 5:00 PM"),
              tz: s.timezone || "EST (US Eastern)",
              duration: s.duration || "4 Days",
              hours: `${s.contact_hours || 35} Contact Hours`,
              seats: seatsLabel,
              statusType,
              price: Number(s.price || activePrice),
              city: s.city || activeCityName,
              country: s.country || "United States"
            });
          });

          const monthlyCatalog =
            Object.keys(liveMonthlyCatalog).length > 0 ? liveMonthlyCatalog : fallbackMonthlyCatalog;

          const monthNames = Object.keys(monthlyCatalog);
          const totalCatalogBatches = monthNames.reduce((acc, m) => acc + monthlyCatalog[m].length, 0);
          const effectiveMonthTab =
            selectedMonthTab === "All Months"
              ? "All Months"
              : monthlyCatalog[selectedMonthTab]
              ? selectedMonthTab
              : monthNames.length > 1
              ? "All Months"
              : monthNames[0];

          const rawMonthBatches =
            effectiveMonthTab === "All Months"
              ? monthNames.flatMap((m) =>
                  monthlyCatalog[m].map((b) => ({ ...b, monthLabel: m }))
                )
              : (monthlyCatalog[effectiveMonthTab] || []).map((b) => ({
                  ...b,
                  monthLabel: effectiveMonthTab
                }));

          const filteredMonthBatches =
            selectedAvailabilityFilter === "Limited Seats"
              ? rawMonthBatches.filter((b) => b.statusType === "fast")
              : selectedAvailabilityFilter === "Sold Out"
              ? rawMonthBatches.filter((b) => b.statusType === "sold_out")
              : rawMonthBatches;

          return (
            <section
              id="monthly-batch-calendar"
              className="bg-white rounded-3xl border-2 border-blue-200/80 shadow-md p-5 sm:p-7 space-y-5 text-left"
            >
              {/* Top Header Row: Title + Back to Course Page */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-[#0066FF] text-[11px] font-black uppercase tracking-wider border border-blue-200">
                      Full Monthly Batch Calendar
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold border border-emerald-200">
                      100% Guaranteed-to-Run Batches
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0B1E33] tracking-tight pt-1">
                    {activeCourseName} —{" "}
                    <span className="text-[#0066FF]">
                      {isSelfLearningMode
                        ? "Self-Paced Learning"
                        : effectiveMonthTab === "All Months"
                        ? "All Upcoming Monthly Batches"
                        : `${effectiveMonthTab} Schedule`}
                    </span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    {!schedulesLoaded ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 flex flex-col items-center justify-center gap-3 text-center">
                  <div className="h-6 w-6 rounded-full border-2 border-[#0066FF] border-t-transparent animate-spin" />
                  <p className="text-xs font-bold text-slate-500">Loading live batch schedules...</p>
                </div>
              ) : isSelfLearningMode ? (
                      <>
                        Instant-access on-demand training for{" "}
                        <strong className="text-[#0B1E33]">Self Learning</strong>. Start immediately
                        and learn at your own pace.
                      </>
                    ) : (
                      <>
                        Showing all {filteredMonthBatches.length} scheduled batches for{" "}
                        <strong className="text-[#0B1E33]">
                          {isInPersonMode
                            ? `In-Person Classroom (${activeCityName})`
                            : "Live Online Virtual Classroom"}
                        </strong>
                        . Pick any week, weekend, or evening cohort below.
                      </>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href={`/courses/${selectedCourseSlug || "pmp-certification"}`}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#0066FF] bg-slate-50 hover:bg-blue-50/40 text-xs font-extrabold text-[#0B1E33] hover:text-[#0066FF] transition-all"
                  >
                    ← Back to Course Page
                  </Link>
                </div>
              </div>

              {/* Controls Row: Month Tabs + Format Toggle + City Selector */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Month Tabs */}
                <div className="flex flex-wrap items-center gap-2">
                  {monthNames.map((mName) => {
                    const isMonthActive = effectiveMonthTab === mName;
                    return (
                      <button
                        key={mName}
                        type="button"
                        onClick={() => setSelectedMonthTab(mName)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 border ${
                          isMonthActive
                            ? "bg-[#0066FF] text-white border-[#0066FF] shadow-sm shadow-blue-500/20"
                            : "bg-[#F8FAFC] text-[#0B1E33] border-slate-200 hover:border-[#0066FF]"
                        }`}
                      >
                        <Calendar size={14} className={isMonthActive ? "text-white" : "text-[#0066FF]"} />
                        <span>{mName}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                            isMonthActive ? "bg-white/20 text-white" : "bg-blue-50 text-[#0066FF]"
                          }`}
                        >
                          {monthlyCatalog[mName].length}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setSelectedMonthTab("All Months")}
                    className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                      effectiveMonthTab === "All Months"
                        ? "bg-[#0066FF] text-white border-[#0066FF] shadow-sm"
                        : "bg-[#F8FAFC] text-[#0B1E33] border-slate-200 hover:border-[#0066FF]"
                    }`}
                  >
                    All Months ({totalCatalogBatches})
                  </button>
                </div>

                {/* Format Switcher & City Selector */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("inperson");
                        setSelectedFormat("In-Person");
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                        isInPersonMode
                          ? "bg-white text-[#0066FF] shadow-2xs"
                          : "text-slate-600 hover:text-[#0B1E33]"
                      }`}
                    >
                      <Building2 size={14} />
                      <span>In-Person (${inPersonPrice.toLocaleString()})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("live");
                        setSelectedFormat("Live Online");
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                        !isInPersonMode && !isSelfLearningMode
                          ? "bg-white text-[#0066FF] shadow-2xs"
                          : "text-slate-600 hover:text-[#0B1E33]"
                      }`}
                    >
                      <Laptop size={14} />
                      <span>Live Online (${liveOnlinePrice.toLocaleString()})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("self");
                        setSelectedFormat("Self Learning");
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelfLearningMode
                          ? "bg-white text-[#0066FF] shadow-2xs"
                          : "text-slate-600 hover:text-[#0B1E33]"
                      }`}
                    >
                      <Play size={14} />
                      <span>Self Learning (${selfLearningPrice.toLocaleString()})</span>
                    </button>
                  </div>

                  {isInPersonMode && (
                    <select
                      value={activeCityName}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B1E33] focus:border-[#0066FF] outline-none cursor-pointer"
                    >
                      {inPersonCitiesForCourse.map((cName) => (
                        <option key={cName} value={cName}>
                          📍 {cName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {!schedulesLoaded ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 flex flex-col items-center justify-center gap-3 text-center">
                  <div className="h-6 w-6 rounded-full border-2 border-[#0066FF] border-t-transparent animate-spin" />
                  <p className="text-xs font-bold text-slate-500">Loading live batch schedules...</p>
                </div>
              ) : isSelfLearningMode ? (
                <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#F8FBFF] to-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold border border-emerald-200">
                        Instant Access • Start Anytime
                      </span>
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-[#0066FF] text-[11px] font-extrabold border border-blue-200">
                        180-Day 24/7 LMS Access
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-[#0B1E33]">
                        {activeCourseName} — Self-Paced Learning
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                        Complete on-demand video curriculum, practice exams, and downloadable study guides.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-slate-700 pt-1">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        On-demand HD video lessons (35 Contact Hours)
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        Full-length practice exams &amp; mock tests
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        Downloadable study guides &amp; templates
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        Course completion certificate included
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200 shrink-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        One-Time Fee
                      </p>
                      <p className="text-2xl font-black text-[#0B1E33]">
                        ${selfLearningPrice.toLocaleString()} <span className="text-xs font-bold text-slate-500">USD</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleAddToCart(
                          activeCourseName,
                          "Self Learning (On-Demand)",
                          selfLearningPrice,
                          "Instant Access (180 Days)",
                          "Self-Paced Online"
                        )
                      }
                      className="px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-extrabold text-xs shadow-sm shadow-orange-500/20 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <span>Enroll Now</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Availability Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-extrabold text-slate-500 mr-1">Filter:</span>
                    {[
                      "All Classes",
                      "Limited Seats",
                      "Sold Out"
                    ].map((flt) => {
                      const isFilterActive = selectedAvailabilityFilter === flt;
                      return (
                        <button
                          key={flt}
                          type="button"
                          onClick={() => setSelectedAvailabilityFilter(flt)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                            isFilterActive
                              ? "bg-[#0B1E33] text-white border-[#0B1E33]"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          {flt}
                        </button>
                      );
                    })}
                  </div>

                  {/* Full Monthly Batches Table / List (12-Column Strict Aligned Grid) */}
                  <div className="rounded-2xl border border-slate-200/90 overflow-hidden divide-y divide-slate-200/70">
                    {filteredMonthBatches.map((batch, bIdx) => (
                      <div
                        key={bIdx}
                        className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 lg:grid-cols-12 items-center gap-3.5 bg-white hover:bg-[#F4F8FF] transition-colors"
                      >
                        {/* Col 1 (4 Cols): Week Badge + Dates + Track */}
                        <div className="lg:col-span-4 flex items-center gap-3.5">
                          <div className="w-14 h-12 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex flex-col items-center justify-center shrink-0">
                            <span className="text-[10px] font-black uppercase">
                              {batch.badgeMonth || extractBadgeParts(batch.dates).month}
                            </span>
                            <span className="text-sm font-black leading-none mt-0.5">
                              {batch.badgeDay || extractBadgeParts(batch.dates).day}
                            </span>
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                {batch.week}
                              </span>
                              <span className="text-[10px] font-bold text-[#0066FF]">
                                • {batch.track}
                              </span>
                            </div>
                            <p className="text-sm font-black text-[#0B1E33] mt-0.5">
                              {batch.dates}
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium">
                              ({batch.days}) •{" "}
                              {isInPersonMode ? `Classroom – ${batch.city || activeCityName}` : "Live Online Classroom"}
                            </p>
                          </div>
                        </div>

                        {/* Col 2 (2 Cols): Time */}
                        <div className="lg:col-span-2 flex items-start gap-2">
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

                        {/* Col 3 (2 Cols): Duration & Contact Hours */}
                        <div className="lg:col-span-2 flex items-start gap-2">
                          <Calendar size={14} className="text-[#0066FF] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-extrabold text-[#0B1E33]">
                              {batch.duration}
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium">
                              ({batch.hours})
                            </p>
                          </div>
                        </div>

                        {/* Col 4 (4 Cols): Status Badge + Price + Enroll Button */}
                        <div className="lg:col-span-4 flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                          <span
                            className={`w-[126px] text-center py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                              batch.statusType === "sold_out"
                                ? "bg-rose-50 text-rose-600 border border-rose-200"
                                : batch.statusType === "fast"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            {batch.seats}
                          </span>

                          <div className="text-base font-black text-[#0B1E33] whitespace-nowrap">
                            ${Number(batch.price || activePrice).toLocaleString()}{" "}
                            <span className="text-[11px] font-bold text-slate-500">USD</span>
                          </div>

                          {batch.statusType === "sold_out" ? (
                            <button
                              type="button"
                              disabled
                              className="px-4 py-2.5 rounded-xl bg-slate-200 text-slate-500 font-extrabold text-xs cursor-not-allowed shrink-0"
                            >
                              Sold Out
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleAddToCart(
                                  activeCourseName,
                                  isInPersonMode
                                    ? `In-Person Classroom (${batch.city || activeCityName})`
                                    : "Live Online Class",
                                  Number(batch.price || activePrice),
                                  batch.dates,
                                  isInPersonMode ? (batch.city || activeCityName) : "Live Virtual Classroom"
                                )
                              }
                              className="px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-extrabold text-xs shadow-sm shadow-orange-500/20 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              <span>Enroll Now</span>
                              <ArrowRight size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Next Month Button at End of Monthly Training Calendar */}
                  {monthNames.length > 1 && (() => {
                    const currentMonthIdx = monthNames.indexOf(effectiveMonthTab);
                    const nextMonthName =
                      effectiveMonthTab === "All Months" || currentMonthIdx === -1
                        ? monthNames[0]
                        : monthNames[(currentMonthIdx + 1) % monthNames.length];
                    return (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                        <p className="text-xs text-slate-500 font-medium">
                          Looking for later dates? View upcoming cohorts for{" "}
                          <strong className="text-[#0B1E33]">{nextMonthName}</strong>.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMonthTab(nextMonthName);
                            scrollToSection("monthly-batch-calendar");
                          }}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0066FF] hover:bg-blue-700 text-white font-extrabold text-xs shadow-sm shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>Next Month ({nextMonthName})</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    );
                  })()}
                </>
              )}
            </section>
          );
        })()}

        {/* ====================================================================
            2. FIND A TRAINING SCHEDULE (5 FILTERS + SEARCH BUTTON + RESET)
            ==================================================================== */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4 text-left">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                <Search size={20} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#0B1E33]">Find a Training Schedule</h2>
                <p className="text-xs text-slate-500 font-medium">
                  Search by certification, location, and training format to find the right batch for you.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RefreshCw size={13} />
              <span>Reset</span>
            </button>
          </div>

          {/* 5 Dropdowns + 1 Orange Search Button Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 items-end">
            {/* 1. Country */}
            <div className="space-y-1">
              <label className="block text-[11px] font-extrabold text-[#0B1E33]">Country</label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#0066FF] outline-none cursor-pointer"
              >
                <option value="United States">🇺🇸 United States</option>
                <option value="Canada">🇨🇦 Canada</option>
                <option value="United Kingdom">🇬🇧 United Kingdom</option>
                <option value="Australia">🇦🇺 Australia</option>
                <option value="All Countries">🌐 All Countries</option>
              </select>
            </div>

            {/* 2. City */}
            <div className="space-y-1">
              <label className="block text-[11px] font-extrabold text-[#0B1E33]">City</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#0066FF] outline-none cursor-pointer"
              >
                <option value="All Cities">📍 New York, NY (All)</option>
                <option value="New York, NY">📍 New York, NY</option>
                <option value="Chicago, IL">📍 Chicago, IL</option>
                <option value="Houston, TX">📍 Houston, TX</option>
                <option value="Los Angeles, CA">📍 Los Angeles, CA</option>
                <option value="Toronto, ON">📍 Toronto, ON</option>
              </select>
            </div>

            {/* 3. Certification / Course */}
            <div className="space-y-1">
              <label className="block text-[11px] font-extrabold text-[#0B1E33]">Certification / Course</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#0066FF] outline-none cursor-pointer"
              >
                <option value="All Courses">🎓 All Certifications</option>
                {coursesList.map((c, idx) => (
                  <option key={idx} value={c.title}>{c.title}</option>
                ))}
              </select>
            </div>

            {/* 4. Training Format */}
            <div className="space-y-1">
              <label className="block text-[11px] font-extrabold text-[#0B1E33]">Training Format</label>
              <select
                value={selectedFormat}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedFormat(val);
                  if (val === "Live Online") scrollToSection("live-online-section");
                  if (val === "Self Learning") scrollToSection("self-learning-section");
                  if (val === "In-Person") scrollToSection("in-person-section");
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#0066FF] outline-none cursor-pointer"
              >
                <option value="All Formats">💻 All Formats</option>
                <option value="Live Online">💻 Live Online Classes</option>
                <option value="Self Learning">🎓 Self Learning</option>
                <option value="In-Person">🏢 In-Person Classroom</option>
              </select>
            </div>

            {/* 5. Date Range */}
            <div className="space-y-1">
              <label className="block text-[11px] font-extrabold text-[#0B1E33]">Date Range</label>
              <select
                value={selectedDateRange}
                onChange={(e) => setSelectedDateRange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#0066FF] outline-none cursor-pointer"
              >
                <option value="All Dates">📅 Select Dates</option>
                <option value="Nov 2026">📅 November 2026</option>
                <option value="Dec 2026">📅 December 2026</option>
                <option value="Weekend">📅 Weekend Batches</option>
              </select>
            </div>

            {/* 6. Orange Search Classes Button */}
            <button
              type="button"
              onClick={() => scrollToSection("live-online-section")}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer h-[38px]"
            >
              <span>Search Classes</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* 3 Large Card-Style Format Tabs hidden — already covered by top scheduler filters */}

        {/* ====================================================================
            4. UPCOMING LIVE ONLINE CLASSES (Horizontal Row Cards - Image 4 Match)
            ==================================================================== */}
        <section id="live-online-section" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="flex items-start gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0 mt-0.5">
                <Laptop size={18} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">Upcoming Live Online Classes</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Join instructor-led, interactive live online training from anywhere in the world.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAllLive(!showAllLive)}
              className="text-xs font-bold text-[#0066FF] hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <span>{showAllLive ? "Show Fewer Live Classes" : "View All Live Online Classes"}</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {displayedLiveOnline.map((row, idx) => {
              const title = row.course_title || selectedCourse || "PMP® Certification Training";
              const acronym = getAcronym(title);
              const badgeTheme = badgeThemes[idx % badgeThemes.length];
              const priceVal = Number(row.price) || (idx === 0 ? 999 : 1799);
              const isFillingFast = idx === 1 || row.status === "Filling Fast";

              return (
                <div
                  key={row.id || idx}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors text-left"
                >
                  {/* Left: Acronym Box + Course Title & Subtitle */}
                  <div className="flex items-center gap-3.5 lg:w-[32%] shrink-0">
                    <div className={`w-16 h-11 rounded-xl border font-black text-xs flex items-center justify-center shrink-0 ${badgeTheme}`}>
                      {acronym}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-[#0B1E33] truncate">{title}</h4>
                      <p className="text-[11px] text-slate-500 font-medium truncate">
                        {acronym === "PMP®"
                          ? "PMBOK® 8th Edition | 2026 Exam Preparation"
                          : acronym === "CAPM®"
                          ? "Project Management Fundamentals"
                          : "Process Improvement & Operational Excellence"}
                      </p>
                    </div>
                  </div>

                  {/* Middle Columns: Dates, Time, Duration */}
                  <div className="grid grid-cols-3 gap-4 flex-1 text-xs">
                    <div>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                        <Calendar size={11} className="text-[#0066FF]" /> Dates
                      </span>
                      <p className="font-black text-[#0B1E33] mt-0.5">{row.date_range || row.batch_date || "Nov 03 – Nov 06, 2026"}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">(Tue – Fri)</p>
                    </div>

                    <div>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                        <Clock size={11} className="text-[#0066FF]" /> Time (EST)
                      </span>
                      <p className="font-black text-[#0B1E33] mt-0.5">9:00 AM – 5:00 PM</p>
                    </div>

                    <div>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                        <Calendar size={11} className="text-[#0066FF]" /> Duration
                      </span>
                      <p className="font-black text-[#0B1E33] mt-0.5">{row.duration || "4 Days"}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">({row.contact_hours || "35"} Contact Hours)</p>
                    </div>
                  </div>

                  {/* Right: Price + Seats Badge + Orange Add to Cart Button */}
                  <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                    <div className="text-base sm:text-lg font-black text-[#0B1E33]">
                      ${priceVal.toLocaleString()} <span className="text-xs font-bold text-slate-500">USD</span>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                        isFillingFast
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      {isFillingFast ? "Filling Fast" : `${row.seats_left || (idx === 0 ? 5 : 8)} Seats Left`}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(title, "Live Online Class", priceVal, row.date_range || row.batch_date || "Nov 03 – Nov 06, 2026")}
                      className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-bold text-xs shadow-sm shadow-orange-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Add to Cart</span>
                      <ShoppingCart size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            5. SELF LEARNING PROGRAMS (3 Side-by-Side Visual Cards - Image 4 Match)
            ==================================================================== */}
        <section id="self-learning-section" className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="flex items-start gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0 mt-0.5">
                <GraduationCap size={18} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">Self Learning Programs</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Flexible, on-demand training with lifetime access to course materials, videos, and practice exams.
                </p>
              </div>
            </div>

            <Link
              href="/certifications"
              className="text-xs font-bold text-[#0066FF] hover:underline flex items-center gap-1 self-start sm:self-auto"
            >
              <span>View All Self Learning Options</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {selfLearningCards.map((card, cidx) => (
              <div
                key={cidx}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between text-left space-y-5"
              >
                <div className="space-y-3.5">
                  <h4 className="text-base font-black text-[#0B1E33]">{card.title}</h4>

                  <div className="grid grid-cols-12 gap-3 items-center">
                    {/* Left 7 Cols: 3 Green Checkmarks */}
                    <ul className="col-span-7 space-y-2 text-[11px] font-bold text-slate-600">
                      {card.bullets.map((b, bidx) => (
                        <li key={bidx} className="flex items-start gap-1.5">
                          <CheckCircle2 size={14} className="text-[#16A34A] shrink-0 mt-0.5" />
                          <span className="leading-snug">{b}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Right 5 Cols: Laptop Mockup Graphic */}
                    <div className="col-span-5">
                      <div className="rounded-xl bg-slate-800 p-1.5 shadow-sm border border-slate-200">
                        {card.screenType === "video" && (
                          <div className="aspect-[16/10] rounded-lg bg-gradient-to-br from-[#0052CC] to-[#07192F] flex items-center justify-center">
                            <div className="w-7 h-7 rounded-full bg-white/25 flex items-center justify-center text-white">
                              <Play size={13} className="fill-white ml-0.5" />
                            </div>
                          </div>
                        )}
                        {card.screenType === "chart" && (
                          <div className="aspect-[16/10] rounded-lg bg-gradient-to-br from-slate-50 to-blue-50 flex items-end justify-center gap-1.5 p-2">
                            <span className="w-2 h-4 bg-blue-300 rounded-t" />
                            <span className="w-2 h-6 bg-blue-500 rounded-t" />
                            <span className="w-2 h-8 bg-[#FF6B00] rounded-t" />
                            <span className="w-2 h-10 bg-emerald-500 rounded-t" />
                          </div>
                        )}
                        {card.screenType === "itil" && (
                          <div className="aspect-[16/10] rounded-lg bg-gradient-to-br from-purple-700 to-indigo-900 flex items-center justify-center text-white font-black text-xs tracking-wider">
                            ITIL®
                          </div>
                        )}
                      </div>
                      <div className="h-1.5 bg-slate-300 rounded-b-lg mx-auto w-4/5 mt-0.5" />
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Price on Left + View Details Button on Right */}
                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xl font-black text-[#0B1E33]">
                    ${card.price} <span className="text-xs font-bold text-slate-500">USD</span>
                  </div>

                  <Link
                    href={`/courses/${card.slug}`}
                    className="px-4 py-2 rounded-full border border-[#0066FF]/40 bg-blue-50/40 hover:bg-[#0066FF] text-[#0066FF] hover:text-white font-bold text-xs transition-all flex items-center gap-1.5"
                  >
                    <span>View Details</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ====================================================================
            6. UPCOMING IN-PERSON CLASSROOM TRAINING (Image 4 Match)
            ==================================================================== */}
        <section id="in-person-section" className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="flex items-start gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0 mt-0.5">
                <Building2 size={18} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-[#0B1E33]">Upcoming In-Person Classroom Training</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Instructor-led training in a classroom setting at convenient locations in 120+ cities.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAllInPerson(!showAllInPerson)}
              className="text-xs font-bold text-[#0066FF] hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <span>{showAllInPerson ? "Show Fewer In-Person Classes" : "View All In-Person Classes"}</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {displayedInPerson.map((row, idx) => {
              const title = row.course_title || "PMP® Certification Training";
              const acronym = getAcronym(title);
              const cityStr = row.city || (idx === 0 ? "New York, NY" : "Chicago, IL");
              const priceVal = Number(row.price) || (idx === 0 ? 1799 : 2749);
              const isFillingFast = idx === 1 || row.status === "Filling Fast";

              return (
                <div
                  key={row.id || idx}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors text-left"
                >
                  {/* Left: Acronym Badge + Title */}
                  <div className="flex items-center gap-3.5 lg:w-[27%] shrink-0">
                    <div className={`w-16 h-11 rounded-xl border font-black text-xs flex items-center justify-center shrink-0 ${idx % 2 === 0 ? "bg-blue-50 text-[#0066FF] border-blue-200" : "bg-purple-50 text-purple-700 border-purple-200"}`}>
                      {acronym}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-[#0B1E33] truncate">{title}</h4>
                      <p className="text-[11px] text-slate-500 font-medium truncate">
                        Classroom Training – {cityStr}
                      </p>
                    </div>
                  </div>

                  {/* Middle: Location, Dates, Time, Duration */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 text-xs">
                    <div>
                      <p className="font-black text-[#0B1E33] flex items-center gap-1">
                        <MapPin size={12} className="text-[#0066FF] shrink-0" />
                        <span>{cityStr}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold pl-4">
                        {row.venue || (idx === 0 ? "Midtown Training Center" : "Downtown Training Center")}
                      </p>
                    </div>

                    <div>
                      <p className="font-black text-[#0B1E33] flex items-center gap-1">
                        <Calendar size={12} className="text-[#0066FF] shrink-0" />
                        <span>{row.date_range || row.batch_date || "Nov 03 – Nov 06, 2026"}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold pl-4">(Tue – Fri)</p>
                    </div>

                    <div>
                      <p className="font-black text-[#0B1E33] flex items-center gap-1">
                        <Clock size={12} className="text-[#0066FF] shrink-0" />
                        <span>9:00 AM – 5:00 PM</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold pl-4">Local Time</p>
                    </div>

                    <div>
                      <p className="font-black text-[#0B1E33] flex items-center gap-1">
                        <Calendar size={12} className="text-[#0066FF] shrink-0" />
                        <span>{row.duration || "4 Days"}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold pl-4">({row.contact_hours || "35 Contact Hours"})</p>
                    </div>
                  </div>

                  {/* Right: Price + Seats Pill + Orange Add to Cart */}
                  <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                    <div className="text-base sm:text-lg font-black text-[#0B1E33]">
                      ${priceVal.toLocaleString()} <span className="text-xs font-bold text-slate-500">USD</span>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                        isFillingFast
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      {isFillingFast ? "Filling Fast" : `${row.seats_left || 7} Seats Left`}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(title, `In-Person Classroom (${cityStr})`, priceVal, row.date_range || row.batch_date || "Nov 03 – Nov 06, 2026", cityStr)}
                      className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-bold text-xs shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            7. CORPORATE TRAINING SOLUTIONS BANNER (Image 4 Match)
            ==================================================================== */}
        <section>
          <div className="bg-gradient-to-r from-white via-[#F4F8FF] to-[#EBF3FF] rounded-3xl border border-blue-100 shadow-xs overflow-hidden grid lg:grid-cols-12 gap-6 items-center p-5 sm:p-6">
            
            {/* Left Photo (4 Cols) */}
            <div className="lg:col-span-4 rounded-2xl overflow-hidden h-44 sm:h-48 bg-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/about_us_professionals.jpg"
                alt="Corporate Team Training"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Middle Copy & 3 Checkmarks (5 Cols) */}
            <div className="lg:col-span-5 space-y-2.5 text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#FF6B00]">
                CORPORATE TRAINING SOLUTIONS
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-[#0B1E33] leading-tight">
                Train Your Team. Drive Real Business Results.
              </h3>
              <ul className="space-y-1.5 pt-1 text-xs font-bold text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#16A34A] shrink-0" />
                  <span>Customized training programs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#16A34A] shrink-0" />
                  <span>Flexible delivery (Onsite, Online, or Blended)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#16A34A] shrink-0" />
                  <span>Group pricing and enterprise support</span>
                </li>
              </ul>
            </div>

            {/* Right 2 Stacked Buttons (3 Cols) */}
            <div className="lg:col-span-3 flex flex-col gap-3">
              <Link
                href="/corporate-training"
                className="w-full py-3 px-4 rounded-xl bg-[#FF6B00] hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-1.5 text-center"
              >
                <span>Request a Corporate Training Proposal</span>
                <ArrowRight size={13} className="shrink-0" />
              </Link>
              <button
                type="button"
                onClick={() => openModal("Schedule a Corporate Training Callback")}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-blue-50 text-[#0066FF] border border-[#0066FF]/40 font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone size={13} />
                <span>Schedule a Callback</span>
              </button>
            </div>

          </div>
        </section>

        {/* ====================================================================
            8. 4-ITEM TRUST STRIP (30-Day Money Back, Secure Payment, etc.)
            ==================================================================== */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs py-5 px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-center lg:divide-x lg:divide-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-black text-[#0B1E33]">30-Day Money Back</h4>
              <p className="text-[11px] text-slate-500 font-medium">100% satisfaction guarantee</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 lg:pl-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
              <CreditCard size={20} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-black text-[#0B1E33]">Secure Payment</h4>
              <p className="text-[11px] text-slate-500 font-medium">Safe &amp; encrypted checkout</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 lg:pl-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
              <InfinityIcon size={20} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-black text-[#0B1E33]">Lifetime Access</h4>
              <p className="text-[11px] text-slate-500 font-medium">For self-learning courses</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 lg:pl-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
              <Headphones size={20} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-black text-[#0B1E33]">Need Help?</h4>
              <p className="text-[11px] text-slate-500 font-medium">Talk to our training advisors</p>
            </div>
          </div>
        </section>

        {/* ====================================================================
            9. BOTTOM DARK NAVY CTA BANNER (Image 4 Match)
            ==================================================================== */}
        <section className="pb-2">
          <div className="rounded-3xl bg-gradient-to-r from-[#07192F] via-[#0D2E59] to-[#07192F] p-6 sm:p-8 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-left">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                <Award size={26} />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Ready to Advance Your Career?
                </h3>
                <p className="text-xs sm:text-sm text-blue-100/85 font-medium">
                  Find the right training schedule and enroll today.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={() => openModal("Get a Free Consultation")}
                className="px-6 py-3.5 rounded-full bg-[#FF6B00] hover:bg-orange-600 text-white font-bold text-xs shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Get a Free Consultation</span>
                <ArrowRight size={14} />
              </button>

              <a
                href={`tel:${(siteSettings?.support_phone || "8887457575").replace(/[^0-9]/g, "")}`}
                className="px-6 py-3.5 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all flex items-center gap-2"
              >
                <Phone size={14} />
                <span>Call Us: {siteSettings?.support_phone || "(888) 745-7575"}</span>
              </a>
            </div>
          </div>
        </section>

      </main>

      <Footer siteSettings={siteSettings} />
    </div>
  );
}

export default function Enroll() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="h-6 w-6 rounded-full border-2 border-[#0066FF] border-t-transparent animate-spin" />
        </div>
      }
    >
      <EnrollContent />
    </Suspense>
  );
}
