import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import {
  Mail,
  MessageCircle,
  MapPin,
  ArrowRight,
  ChevronRight,
  Menu,
  X,
  CheckCircle2,
  Star,
  Quote,
  CreditCard,
  Upload,
  Lock,
  Trash2,
  Send,
  LogOut,
  Clock,
  PenTool,
  Crop,
  Briefcase,
  Share2,
  Loader2,
  Moon,
  Sun,
} from "lucide-react";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth, loginWithGoogle, logout } from "./firebase";
import ChatWidget from "./ChatWidget";
import ClientDashboard from "./ClientDashboard";

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const [payoneerCopied, setPayoneerCopied] = useState(false);
  const [activePricingTab, setActivePricingTab] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState<{
    category: string;
    name: string;
    price: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);

  // Admin & User State
  const [user, setUser] = useState<any>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isClientDashboardOpen, setIsClientDashboardOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [adminActiveTab, setAdminActiveTab] = useState<"inquiries" | "chats">(
    "inquiries",
  );
  const [adminChats, setAdminChats] = useState<any[]>([]);
  const [adminSelectedChat, setAdminSelectedChat] = useState<any>(null);
  const [adminChatMessages, setAdminChatMessages] = useState<any[]>([]);
  const [adminNewMessage, setAdminNewMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user?.email === "adilk5630@gmail.com") {
      const qInq = query(
        collection(db, "inquiries"),
        orderBy("createdAt", "desc"),
      );
      const unsubInq = onSnapshot(
        qInq,
        (snapshot) => {
          const inqs: any[] = [];
          snapshot.forEach((doc) => inqs.push({ id: doc.id, ...doc.data() }));
          setInquiries(inqs);
        },
        (err) => {
          console.error("Error fetching inquiries: ", err);
        },
      );

      const qChats = query(
        collection(db, "chats"),
        orderBy("updatedAt", "desc"),
      );
      const unsubChats = onSnapshot(
        qChats,
        (snapshot) => {
          const c: any[] = [];
          snapshot.forEach((doc) => c.push({ id: doc.id, ...doc.data() }));
          setAdminChats(c);
        },
        (err) => {
          console.error("Error fetching chats: ", err);
        },
      );

      return () => {
        unsubInq();
        unsubChats();
      };
    }
  }, [user]);

  useEffect(() => {
    let unsubMsgs: any = null;
    if (adminSelectedChat) {
      const qMsgs = query(
        collection(db, "chats", adminSelectedChat.id, "messages"),
        orderBy("createdAt", "asc"),
      );
      unsubMsgs = onSnapshot(qMsgs, (snapshot) => {
        const msgs: any[] = [];
        snapshot.forEach((doc) => msgs.push({ id: doc.id, ...doc.data() }));
        setAdminChatMessages(msgs);
      });
    } else {
      setAdminChatMessages([]);
    }
    return () => {
      if (unsubMsgs) unsubMsgs();
    };
  }, [adminSelectedChat]);

  const handleAdminSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminNewMessage.trim() || !adminSelectedChat || !user) return;

    const text = adminNewMessage.trim();
    setAdminNewMessage("");

    try {
      await addDoc(collection(db, "chats", adminSelectedChat.id, "messages"), {
        text,
        senderId: user.uid,
        senderRole: "admin",
        createdAt: serverTimestamp(),
      });
      // Update chat thread updatedAt
      await setDoc(
        doc(db, "chats", adminSelectedChat.id),
        {
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (err) {
      console.error("Error sending admin message", err);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (confirm("Are you sure you want to delete this inquiry?")) {
      try {
        await deleteDoc(doc(db, "inquiries", id));
      } catch (err) {
        console.error("Error deleting inquiry:", err);
      }
    }
  };

  const handleAdminToggle = () => {
    setIsAdminOpen(true);
  };

  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const opacity1 = useTransform(scrollY, [0, 300], [1, 0]);

  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const elem = document.querySelector(location.hash);
      if (elem) {
        elem.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location]);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/#about" },
    { name: "Services", href: "/#services" },
    { name: "Portfolio", href: "/portfolio" },
    { name: "Pricing", href: "/#pricing" },
    { name: "Testimonials", href: "/#testimonials" },
    { name: "Contact", href: "/#contact" },
  ];

  const pricingCategories = [
    {
      category: "Logo Design",
      packages: [
        {
          name: "Basic",
          price: "$30",
          desc: "1 Minimalist Logo Concept, High-Res JPG/PNG, 3 Revisions",
          delivery: "2 Days",
          features: ["1 Concept", "JPG/PNG", "3 Revisions"],
        },
        {
          name: "Standard",
          price: "$40",
          desc: "2 Logo Concepts, Vector Source Files, Unlimited Revisions",
          delivery: "3 Days",
          features: ["2 Concepts", "Vector Files", "Unlimited Revisions"],
        },
        {
          name: "Premium",
          price: "$70",
          desc: "3 Premium Concepts, Full Branding Kit, Social Media Kit",
          delivery: "4 Days",
          features: [
            "3 Concepts",
            "Branding Kit",
            "Social Media",
            "Priority Support",
          ],
        },
      ],
    },
    {
      category: "Vector Tracing",
      packages: [
        {
          name: "Basic",
          price: "$30",
          desc: "Simple Line Art/Logo, High-Res Vector, 1 Revision",
          delivery: "24 Hours",
          features: ["Simple Art", "High-Res Vector", "1 Revision"],
        },
        {
          name: "Standard",
          price: "$40",
          desc: "Moderate Complexity, AI/EPS/SVG/PDF provided, 3 Revisions",
          delivery: "2 Days",
          features: ["Moderate Complexity", "Source Files", "3 Revisions"],
        },
        {
          name: "Premium",
          price: "$70",
          desc: "Highly Complex Artwork, Manual Redraw, Unlimited Revisions",
          delivery: "3 Days",
          features: [
            "Highly Complex",
            "Manual Redraw",
            "Unlimited Revisions",
            "Express",
          ],
        },
      ],
    },
    {
      category: "Branding Design",
      packages: [
        {
          name: "Basic",
          price: "$30",
          desc: "Business Card & Letterhead, Print-Ready Files",
          delivery: "2 Days",
          features: ["Business Card", "Letterhead", "Print-Ready"],
        },
        {
          name: "Standard",
          price: "$40",
          desc: "Full Stationery Design, Envelope & Folder, Source Files",
          delivery: "4 Days",
          features: ["Full Stationery", "Source Files", "Revisions"],
        },
        {
          name: "Premium",
          price: "$70",
          desc: "Complete Brand Guidelines, All Stationery, Typography",
          delivery: "7 Days",
          features: [
            "Brand Guidelines",
            "All Stationery",
            "Typography & Color",
            "Priority",
          ],
        },
      ],
    },
    {
      category: "Social Media Design",
      packages: [
        {
          name: "Basic",
          price: "$30",
          desc: "3 Custom Posts/Banners, Matching Brand Style",
          delivery: "3 Days",
          features: ["3 Custom Posts", "Brand Matching", "High-Res"],
        },
        {
          name: "Standard",
          price: "$40",
          desc: "6 Custom Designs, Story Templates, Source Files",
          delivery: "5 Days",
          features: ["6 Custom Designs", "Story Templates", "Source Files"],
        },
        {
          name: "Premium",
          price: "$70",
          desc: "12 Designs, Full Campaign Creatives, Account Setup Assets",
          delivery: "10 Days",
          features: [
            "12 Designs",
            "Campaign Creatives",
            "Account Assets",
            "Priority",
          ],
        },
      ],
    },
  ];

  const services = [
    {
      title: "Logo Design",
      items: [
        "Modern Logo Design",
        "Minimalist Logos",
        "Luxury Brand Logos",
        "Sports & Esports Logos",
        "Fishing Brand Logos",
        "Business Identity Design",
      ],
      number: "01",
      icon: <PenTool size={28} />,
    },
    {
      title: "Vector Tracing",
      items: [
        "Convert JPG/PNG to Vector",
        "Manual Vector Redraw",
        "High-Resolution Artwork",
        "Print-Ready AI/EPS/SVG Files",
        "Logo Recreation",
      ],
      number: "02",
      icon: <Crop size={28} />,
    },
    {
      title: "Branding Design",
      items: [
        "Business Cards",
        "Social Media Kits",
        "Packaging Design",
        "Brand Style Guides",
        "Stationery Design",
      ],
      number: "03",
      icon: <Briefcase size={28} />,
    },
    {
      title: "Social Media Design",
      items: [
        "Instagram Posts",
        "Facebook Banners",
        "YouTube Thumbnails",
        "Ad Creatives",
        "Promotional Designs",
      ],
      number: "04",
      icon: <Share2 size={28} />,
    },
  ];

  const portfolio = [
    {
      title: "Premium Fishing Brand Logo",
      desc: "Modern aggressive fishing logo with premium typography and predator-style icon design suitable for apparel and tackle packaging.",
      img: "https://images.unsplash.com/photo-1599839619722-39751411ea63?q=80&w=1000&auto=format&fit=crop",
    },
    {
      title: "Luxury Minimal Logo Collection",
      desc: "Clean and modern luxury logos designed with strong typography and elegant layouts.",
      img: "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=1000&auto=format&fit=crop",
    },
    {
      title: "Vector Tracing Showcase",
      desc: "Manual high-quality vector recreations converted from low-resolution images into scalable artwork.",
      img: "https://images.unsplash.com/photo-1626544827763-d516dce335e2?q=80&w=1000&auto=format&fit=crop",
    },
    {
      title: "Sports Brand Identity",
      desc: "Bold and energetic branding concepts for fitness and esports-style businesses.",
      img: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?q=80&w=1000&auto=format&fit=crop",
    },
  ];

  const skills = [
    "Logo Design",
    "Vector Tracing",
    "Brand Identity",
    "Typography",
    "Adobe Illustrator",
    "Adobe Photoshop",
    "Social Media Design",
    "Print Design",
    "Packaging Design",
  ];

  const whyChooseMe = [
    "100% Original Designs",
    "Unlimited Revisions",
    "Fast Delivery",
    "High-Quality Vector Files",
    "Professional Communication",
    "Creative & Modern Concepts",
  ];

  const testimonials = [
    {
      text: "Excellent logo designer with amazing creativity and fast communication.",
    },
    { text: "Perfect vector tracing work. Clean and professional results." },
    {
      text: "Very talented designer. Highly recommended for branding projects.",
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] selection:bg-[var(--color-ink)] selection:text-[var(--color-bg)] font-sans scroll-smooth">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--color-bg)] px-10 py-6 border-b border-ink flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="font-serif text-2xl font-bold tracking-tighter italic uppercase flex items-center gap-2">
            Adil.<span className="font-light">Studio</span>
          </div>

          <div className="hidden md:flex gap-12 font-semibold tracking-widest text-[10px] uppercase">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={
                  link.name === "Contact"
                    ? "text-[var(--color-accent)]"
                    : "hover:underline"
                }
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="hover:opacity-60 transition-opacity"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-[var(--color-bg)] flex flex-col items-center justify-center gap-8 md:hidden"
          >
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="title-text text-4xl"
              >
                {link.name}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <>
                {/* Hero Section */}
                <section
                  id="home"
                  className="relative min-h-screen flex items-center justify-center px-10 overflow-hidden pt-20 border-b border-ink"
                >
                  <motion.div
                    style={{ y: y1, opacity: opacity1 }}
                    className="absolute inset-0 z-0 opacity-10"
                  >
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[var(--color-bg)] z-10" />
                    <img
                      src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop"
                      alt="Abstract background"
                      className="w-full h-full object-cover grayscale opacity-30 mix-blend-multiply hover:scale-105 transition-transform duration-500"
                    />
                  </motion.div>

                  <div className="relative z-10 max-w-5xl flex flex-col items-center text-center">
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm uppercase tracking-widest font-semibold mb-6"
                    >
                      Creative Graphic Designer & Vector Artist
                    </motion.p>

                    <motion.h1
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="font-serif text-5xl md:text-7xl lg:text-8xl mb-8 leading-[0.9] tracking-tight"
                    >
                      Professional
                      <br />
                      <span className="italic font-light">Logo Design</span> &
                      <br />
                      Brand Identity
                    </motion.h1>

                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="max-w-2xl text-lg text-neutral-600 mb-12 font-light"
                    >
                      Vector Tracing & Brand Identity Solutions for Businesses
                      Worldwide. Clean, professional, and memorable designs that
                      stand out in the market.
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="flex flex-wrap gap-4 justify-center"
                    >
                      <Link
                        to="/portfolio"
                        className="pill-filled flex items-center gap-2"
                      >
                        View Portfolio <ArrowRight size={16} />
                      </Link>
                      <Link to="/#contact" className="pill-button">
                        Hire Me
                      </Link>
                    </motion.div>
                  </div>
                </section>

                <div className="horizontal-line w-full max-w-7xl mx-auto"></div>

                {/* About Section */}
                <section
                  id="about"
                  className="py-24 md:py-40 px-10 border-b border-ink"
                >
                  <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
                    <div className="relative aspect-square rounded-full border border-ink p-2 md:p-4 bg-[var(--color-surface)] overflow-hidden mx-auto w-full max-w-[300px] md:max-w-[400px]">
                      <img
                        src="/profile-picture.png"
                        alt="Adil - Designer Portrait"
                        className="w-full h-full object-cover rounded-full grayscale mix-blend-multiply hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop";
                        }}
                      />
                    </div>
                    <div>
                      <h2 className="font-serif text-4xl md:text-6xl mb-8">
                        About Me
                      </h2>
                      <div className="space-y-6 text-neutral-600 font-light text-lg">
                        <p>
                          I am a passionate graphic designer specializing in
                          logo design, vector tracing, brand identity, and
                          modern visual solutions. I help brands create clean,
                          professional, and memorable designs that stand out in
                          the market.
                        </p>
                        <p>
                          With expertise in industry-standard tools like Adobe
                          Illustrator and Adobe Photoshop, I deliver
                          high-quality designs suitable for print, social media,
                          apparel, packaging, and digital branding.
                        </p>
                      </div>
                      <div className="mt-12 flex flex-wrap gap-3">
                        {skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="px-4 py-2 border border-ink text-xs uppercase tracking-widest font-semibold hover:bg-[var(--color-ink)] hover:text-white hover:scale-105 transition-all duration-300 cursor-default"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Services Section */}
                <section
                  id="services"
                  className="py-24 md:py-40 px-10 border-b border-ink"
                >
                  <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-20 gap-8 border-b border-ink pb-8">
                      <h2 className="title-text text-4xl md:text-6xl">
                        My Services
                      </h2>
                      <p className="text-[10px] uppercase tracking-wider font-semibold opacity-60">
                        What I can do for you
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 border-t border-l border-ink">
                      {services.map((service, index) => (
                        <div
                          key={index}
                          className="grid-line p-10 flex flex-col justify-between service-card min-h-[300px] group"
                        >
                          <div className="flex justify-between items-start mb-12">
                            <span className="text-xs font-serif italic">
                              {service.number} / {service.title}
                            </span>
                            <div className="group-hover:animate-bounce transition-all duration-300">
                              {service.icon}
                            </div>
                          </div>
                          <div>
                            <h3 className="text-3xl font-serif mb-6">
                              {service.title}
                            </h3>
                            <ul className="space-y-4">
                              {service.items.map((item, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-3 text-sm opacity-80 uppercase tracking-widest font-semibold text-[10px]"
                                >
                                  <span className="text-[10px] opacity-60">
                                    •
                                  </span>
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Portfolio Link Snippet for Home Page */}
                <section className="py-24 px-10 border-b border-ink flex justify-center">
                  <Link
                    to="/portfolio"
                    className="pill-button text-2xl px-12 py-6"
                  >
                    View Full Portfolio{" "}
                    <ArrowRight size={20} className="inline ml-2" />
                  </Link>
                </section>

                {/* Skills & Why Choose Me */}
                <section className="py-24 md:py-40 px-10 border-b border-ink">
                  <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-24">
                    <div>
                      <h2 className="title-text text-3xl md:text-5xl mb-12 border-b border-ink pb-4">
                        Expertise
                      </h2>
                      <div className="flex flex-wrap gap-4">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-5 py-3 border border-ink text-xs uppercase tracking-widest font-semibold hover:bg-[var(--color-ink)] hover:text-white hover:scale-105 transition-all duration-300 cursor-default inline-block"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h2 className="title-text text-3xl md:text-5xl mb-12 border-b border-ink pb-4">
                        Why Choose Me
                      </h2>
                      <ul className="grid sm:grid-cols-2 gap-y-6 gap-x-4">
                        {whyChooseMe.map((reason, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-4 text-sm uppercase tracking-widest font-semibold opacity-80"
                          >
                            <span className="text-xs opacity-60 mt-0.5">•</span>
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Pricing Section */}
                <section
                  id="pricing"
                  className="py-24 md:py-40 px-10 border-b border-ink"
                >
                  <div className="max-w-7xl mx-auto">
                    <h2 className="title-text text-4xl md:text-6xl mb-12 text-center border-b border-ink pb-8">
                      Investment
                    </h2>

                    {/* Category Tabs */}
                    <div className="flex flex-wrap justify-center gap-4 mb-16">
                      {pricingCategories.map((cat, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActivePricingTab(idx)}
                          className={`text-[10px] uppercase tracking-widest font-bold px-6 py-3 border border-ink transition-colors ${activePricingTab === idx ? "bg-[var(--color-ink)] text-[var(--color-bg)]" : "bg-transparent text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-bg)]"}`}
                        >
                          {cat.category}
                        </button>
                      ))}
                    </div>

                    {/* Pricing Cards */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activePricingTab}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="grid md:grid-cols-3 gap-8"
                      >
                        {pricingCategories[activePricingTab].packages.map(
                          (pkg, idx) => (
                            <div
                              key={idx}
                              className="border border-ink p-10 bg-[var(--color-surface)] flex flex-col justify-between group hover:bg-[var(--color-ink)] hover:text-[var(--color-bg)] transition-colors duration-300"
                            >
                              <div>
                                <h3 className="text-sm uppercase tracking-widest font-bold mb-4">
                                  {pkg.name}
                                </h3>
                                <div className="text-4xl font-serif mb-2">
                                  {pkg.price}
                                </div>
                                <div className="text-xs uppercase tracking-widest font-bold opacity-60 mb-6 flex items-center gap-2">
                                  <Clock size={12} /> Delivery: {pkg.delivery}
                                </div>
                                <p className="text-sm opacity-60 leading-relaxed mb-8 min-h-[40px] font-light">
                                  {pkg.desc}
                                </p>
                                <ul className="space-y-4 mb-12">
                                  {pkg.features.map((feature, fIdx) => (
                                    <li
                                      key={fIdx}
                                      className="flex items-start gap-4 text-xs uppercase tracking-widest font-semibold opacity-80"
                                    >
                                      <span className="text-[10px] opacity-60 mt-0.5">
                                        •
                                      </span>
                                      <span>{feature}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <button
                                onClick={() =>
                                  setSelectedPackage({
                                    category:
                                      pricingCategories[activePricingTab]
                                        .category,
                                    name: pkg.name,
                                    price: pkg.price,
                                  })
                                }
                                className="block w-full text-center border border-ink py-4 text-[10px] uppercase tracking-widest font-bold group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-bg)] transition-colors"
                              >
                                Choose {pkg.name}
                              </button>
                            </div>
                          ),
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </section>

                {/* Testimonials */}
                <section
                  id="testimonials"
                  className="py-24 md:py-40 px-10 border-b border-ink"
                >
                  <div className="max-w-7xl mx-auto text-center">
                    <h2 className="title-text text-4xl md:text-6xl mb-20 border-b border-ink pb-8 inline-block px-12">
                      Client Voices
                    </h2>
                    <div className="grid md:grid-cols-3 border-t border-l border-ink mt-8">
                      {testimonials.map((test, i) => (
                        <div
                          key={i}
                          className="p-12 grid-line bg-[var(--color-surface)] flex flex-col justify-center min-h-[300px]"
                        >
                          <p className="font-serif text-lg leading-relaxed italic mb-8">
                            "{test.text}"
                          </p>
                          <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">
                            - Recent Client
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Contact Section */}
                <section
                  id="contact"
                  className="py-24 md:py-40 px-10 text-center"
                >
                  <div className="max-w-3xl mx-auto flex flex-col items-center">
                    <h2 className="font-serif text-5xl md:text-8xl mb-8 leading-none">
                      Let's Work
                      <br />
                      <span className="italic">Together</span>
                    </h2>
                    <p className="text-xl opacity-60 mb-16 font-light">
                      Need a professional logo or vector tracing service for
                      your business? Feel free to contact me anytime.
                    </p>

                    <div className="flex flex-col sm:flex-row flex-wrap gap-8 sm:gap-16 text-left w-full sm:w-auto justify-center">
                      <a
                        href="mailto:adilk5630@gmail.com"
                        className="flex items-center gap-4 group"
                      >
                        <div className="w-16 h-16 border border-ink flex items-center justify-center group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-bg)] transition-colors">
                          <Mail size={24} className="group-hover:animate-bounce transition-all duration-300" />
                        </div>
                        <div>
                          <div className="text-[10px] uppercase tracking-widest font-semibold opacity-60 mb-1">
                            Email
                          </div>
                          <div className="text-sm font-semibold">
                            adilk5630@gmail.com
                          </div>
                        </div>
                      </a>

                      <a
                        href="https://wa.me/923168861418"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-4 group"
                      >
                        <div className="w-16 h-16 border border-ink flex items-center justify-center group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-bg)] transition-colors">
                          <MessageCircle size={24} className="group-hover:animate-bounce transition-all duration-300" />
                        </div>
                        <div>
                          <div className="text-[10px] uppercase tracking-widest font-semibold opacity-60 mb-1">
                            WhatsApp
                          </div>
                          <div className="text-sm font-semibold">
                            +923168861418
                          </div>
                        </div>
                      </a>

                      <div className="flex items-center gap-4 group">
                        <div className="w-16 h-16 border border-ink flex items-center justify-center group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-bg)] transition-colors">
                          <MapPin size={24} className="group-hover:animate-bounce transition-all duration-300" />
                        </div>
                        <div>
                          <div className="text-[10px] uppercase tracking-widest font-semibold opacity-60 mb-1">
                            Location
                          </div>
                          <div className="text-sm font-semibold">
                            Islamabad, Pakistan
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText("1342134344555");
                          }
                          setPayoneerCopied(true);
                          setTimeout(() => setPayoneerCopied(false), 2000);
                        }}
                        className="flex items-center gap-4 group cursor-pointer text-left"
                      >
                        <div
                          className={`w-16 h-16 border border-ink flex items-center justify-center transition-colors ${payoneerCopied ? "bg-green-600 text-white border-green-600" : "group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-bg)]"}`}
                        >
                          {payoneerCopied ? (
                            <CheckCircle2 size={24} />
                          ) : (
                            <CreditCard size={24} />
                          )}
                        </div>
                        <div>
                          <div
                            className={`text-[10px] uppercase tracking-widest font-semibold mb-1 ${payoneerCopied ? "text-green-600" : "opacity-60"}`}
                          >
                            {payoneerCopied ? "Copied!" : "Payoneer ID"}
                          </div>
                          <div className="text-sm font-semibold group-hover:underline">
                            1342134344555 (Click to copy)
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                </section>
              </>
            }
          />

          <Route
            path="/portfolio"
            element={
              <div className="pt-24">
                {/* Portfolio Section */}
                <section
                  id="portfolio"
                  className="py-24 md:py-40 px-10 border-b border-ink"
                >
                  <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-20 gap-8 border-b border-ink pb-8">
                      <h2 className="title-text text-4xl md:text-6xl">
                        Selected Work
                      </h2>
                      <p className="text-[10px] uppercase tracking-wider font-semibold opacity-60">
                        Creative Portfolio
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12 gap-y-24">
                      {portfolio.map((item, index) => (
                        <div
                          key={index}
                          className="portfolio-card group cursor-pointer border border-ink p-4 bg-[var(--color-surface)]"
                        >
                          <div className="aspect-[4/3] image-mask mb-8 relative border border-ink">
                            <img
                              src={item.img}
                              alt={item.title}
                              className="w-full h-full object-cover grayscale mix-blend-multiply group-hover:grayscale-0"
                            />
                          </div>
                          <h3 className="text-2xl font-serif italic mb-4">
                            {item.title}
                          </h3>
                          <p className="opacity-60 font-light leading-relaxed text-sm">
                            {item.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            }
          />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="h-24 border-t border-ink flex items-center justify-between px-10 bg-[var(--color-ink)] text-white overflow-hidden text-[9px] uppercase tracking-widest font-bold">
        <div className="flex items-center gap-6">
          <span>
            &copy; {new Date().getFullYear()} Vector Artist Portfolio. All
            rights reserved.
          </span>
          {(!user || user.email === "adilk5630@gmail.com") && (
            <button
              onClick={handleAdminToggle}
              className="hover:text-[var(--color-accent)] uppercase flex items-center gap-1 opacity-50 hover:opacity-100 transition-opacity"
            >
              <Lock size={12} /> Admin
            </button>
          )}
          {(!user || user.email !== "adilk5630@gmail.com") && (
            <button
              onClick={() =>
                user ? setIsClientDashboardOpen(true) : loginWithGoogle()
              }
              className="hover:text-[var(--color-accent)] uppercase flex items-center gap-1 opacity-50 hover:opacity-100 transition-opacity"
            >
              <LogOut size={12} /> {user ? "My Dashboard" : "Client Login"}
            </button>
          )}
        </div>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="hover:text-[var(--color-accent)] uppercase"
        >
          Back to Top ↑
        </button>
      </footer>

      {/* Admin Panel Modal */}
      <AnimatePresence>
        {isAdminOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-[var(--color-bg)] flex flex-col font-sans"
          >
            <div className="p-6 border-b border-ink flex items-center justify-between">
              <h2 className="title-text text-3xl">Admin Dashboard</h2>
              <div className="flex items-center gap-6">
                {user ? (
                  <>
                    <span className="text-xs uppercase tracking-widest font-semibold opacity-60 px-4 border-r border-ink mr-2">
                      {user.email}
                    </span>
                    <button
                      onClick={logout}
                      className="text-xs uppercase tracking-widest font-bold hover:text-[var(--color-accent)] transition-colors"
                    >
                      Logout
                    </button>
                  </>
                ) : null}
                <button
                  onClick={() => setIsAdminOpen(false)}
                  className="hover:opacity-50 transition-opacity p-2 text-[var(--color-ink)]"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 max-w-7xl mx-auto w-full">
              {!user ? (
                <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center border p-12 border-ink">
                  <Lock size={48} className="mb-6 opacity-20" />
                  <h3 className="font-serif text-3xl mb-4">
                    Admin Access Required
                  </h3>
                  <p className="text-sm opacity-60 mb-8 font-light">
                    Please log in to view project inquiries and messages.
                  </p>
                  <button
                    onClick={loginWithGoogle}
                    className="px-10 py-4 bg-[var(--color-ink)] text-[var(--color-bg)] text-[10px] uppercase tracking-widest font-bold hover:opacity-90 w-full flex items-center justify-center gap-2"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : user.email !== "adilk5630@gmail.com" ? (
                <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center border p-12 border-ink">
                  <Lock size={48} className="mb-6 opacity-20" />
                  <h3 className="font-serif text-3xl mb-4 text-red-600">
                    Access Denied
                  </h3>
                  <p className="text-sm opacity-60 mb-8 font-light">
                    You do not have permission to view this section.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col h-full">
                  <div className="flex gap-4 mb-10 border-b border-ink pb-4">
                    <button
                      onClick={() => {
                        setAdminActiveTab("inquiries");
                        setAdminSelectedChat(null);
                      }}
                      className={`text-sm uppercase tracking-widest font-bold px-4 py-2 ${adminActiveTab === "inquiries" ? "bg-[var(--color-ink)] text-white" : "hover:bg-black/5"}`}
                    >
                      Inquiries ({inquiries.length})
                    </button>
                    <button
                      onClick={() => setAdminActiveTab("chats")}
                      className={`text-sm uppercase tracking-widest font-bold px-4 py-2 ${adminActiveTab === "chats" ? "bg-[var(--color-ink)] text-white" : "hover:bg-black/5"}`}
                    >
                      Live Chats ({adminChats.length})
                    </button>
                  </div>

                  {adminActiveTab === "inquiries" && (
                    <div className="flex-1 overflow-y-auto pr-4">
                      {inquiries.length === 0 ? (
                        <div className="text-center py-24 border border-ink bg-[var(--color-surface)]/5 opacity-50">
                          <p className="text-sm uppercase tracking-widest font-semibold">
                            No inquiries yet.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {inquiries.map((inq) => (
                            <div
                              key={inq.id}
                              className="border border-ink p-8 bg-[var(--color-surface)] relative group"
                            >
                              <button
                                onClick={() => handleDeleteInquiry(inq.id)}
                                className="absolute top-8 right-8 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50"
                                title="Delete Inquiry"
                              >
                                <Trash2 size={20} />
                              </button>

                              <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-6 border-b border-ink/20 pb-6 gap-4">
                                <div>
                                  <h4 className="font-serif text-2xl mb-1">
                                    {inq.name}
                                  </h4>
                                  <a
                                    href={`mailto:${inq.email}`}
                                    className="text-sm opacity-60 hover:text-[var(--color-ink)] hover:underline font-light"
                                  >
                                    {inq.email}
                                  </a>
                                </div>
                                <div className="text-left md:text-right flex flex-col md:items-end gap-2">
                                  <span className="inline-block px-3 py-1 border border-ink text-[10px] uppercase tracking-widest font-bold mb-2">
                                    {inq.packageCategory} - {inq.packageName}
                                  </span>
                                  <div className="text-sm font-semibold">
                                    {inq.packagePrice}
                                  </div>
                                  <div className="text-xs opacity-40 mt-1">
                                    {inq.createdAt?.toDate().toLocaleString()}
                                  </div>
                                  <select 
                                    value={inq.status || 'pending'}
                                    onChange={async (e) => {
                                      try {
                                        await updateDoc(doc(db, 'inquiries', inq.id), { status: e.target.value });
                                      } catch (err) {
                                        console.error("Error updating status", err);
                                      }
                                    }}
                                    className="mt-2 text-xs border border-ink p-1 bg-[var(--color-surface)] focus:outline-none"
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                  </select>
                                  <div className="flex flex-col gap-1 mt-2 text-xs w-full max-w-[200px]">
                                    <label className="opacity-60 flex justify-between items-center">
                                      Start:
                                      <input 
                                        type="date"
                                        value={inq.estimatedStartDate ? inq.estimatedStartDate.toDate().toISOString().split('T')[0] : ''}
                                        onChange={async (e) => {
                                          try {
                                            const date = e.target.value ? Timestamp.fromDate(new Date(e.target.value)) : null;
                                            await updateDoc(doc(db, 'inquiries', inq.id), { estimatedStartDate: date });
                                          } catch (err) {
                                            console.error("Error updating start date", err);
                                          }
                                        }}
                                        className="border border-ink p-1 ml-2 bg-[var(--color-surface)]"
                                      />
                                    </label>
                                    <label className="opacity-60 flex justify-between items-center">
                                      Deadline:
                                      <input 
                                        type="date"
                                        value={inq.deadline ? inq.deadline.toDate().toISOString().split('T')[0] : ''}
                                        onChange={async (e) => {
                                          try {
                                            const date = e.target.value ? Timestamp.fromDate(new Date(e.target.value)) : null;
                                            await updateDoc(doc(db, 'inquiries', inq.id), { deadline: date });
                                          } catch (err) {
                                            console.error("Error updating deadline", err);
                                          }
                                        }}
                                        className="border border-ink p-1 ml-2 bg-[var(--color-surface)]"
                                      />
                                    </label>
                                  </div>
                                </div>
                              </div>
                              <div className="whitespace-pre-wrap font-light text-sm opacity-80 leading-relaxed">
                                {inq.details}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {adminActiveTab === "chats" && (
                    <div className="flex-1 flex gap-8 h-[600px]">
                      {/* Chat List */}
                      <div className="w-1/3 border border-ink overflow-y-auto bg-[var(--color-surface)] flex flex-col">
                        {adminChats.length === 0 ? (
                          <div className="p-8 text-center opacity-50 text-sm uppercase tracking-widest font-semibold flex-1 flex items-center justify-center">
                            No chats yet
                          </div>
                        ) : (
                          adminChats.map((c) => (
                            <button
                              key={c.id}
                              onClick={() => setAdminSelectedChat(c)}
                              className={`p-4 border-b border-ink/20 text-left hover:bg-black/5 transition-colors ${adminSelectedChat?.id === c.id ? "bg-black/5 border-l-4 border-l-[var(--color-ink)]" : "border-l-4 border-l-transparent"}`}
                            >
                              <div className="font-semibold text-sm truncate">
                                {c.clientName}
                              </div>
                              <div className="text-xs opacity-60 truncate">
                                {c.clientEmail}
                              </div>
                            </button>
                          ))
                        )}
                      </div>

                      {/* Chat Messages */}
                      <div className="w-2/3 border border-ink bg-[var(--color-surface)] flex flex-col">
                        {adminSelectedChat ? (
                          <>
                            <div className="p-4 border-b border-ink bg-black/5 flex justify-between items-center">
                              <div>
                                <div className="font-semibold text-sm">
                                  {adminSelectedChat.clientName}
                                </div>
                                <div className="text-xs opacity-60">
                                  {adminSelectedChat.clientEmail}
                                </div>
                              </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                              {adminChatMessages.length === 0 && (
                                <div className="text-center opacity-50 text-sm mt-10">
                                  No messages yet.
                                </div>
                              )}
                              {adminChatMessages.map((msg) => {
                                const isAdmin = msg.senderRole === "admin";
                                return (
                                  <div
                                    key={msg.id}
                                    className={`flex flex-col max-w-[80%] ${isAdmin ? "self-end items-end ml-auto" : "self-start items-start"}`}
                                  >
                                    <span className="text-[8px] uppercase tracking-widest font-bold opacity-40 mb-1 px-1">
                                      {isAdmin
                                        ? "You (Admin)"
                                        : adminSelectedChat.clientName}
                                    </span>
                                    <div
                                      className={`px-4 py-2 text-sm font-light ${isAdmin ? "bg-[var(--color-ink)] text-white" : "bg-black/5 border border-ink"}`}
                                    >
                                      {msg.text}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            <form
                              onSubmit={handleAdminSendMessage}
                              className="p-4 border-t border-ink flex gap-2"
                            >
                              <input
                                type="text"
                                value={adminNewMessage}
                                onChange={(e) =>
                                  setAdminNewMessage(e.target.value)
                                }
                                placeholder="Type your reply..."
                                className="flex-1 bg-transparent border border-ink px-4 py-2 text-sm focus:outline-none focus:bg-black/5"
                              />
                              <button
                                type="submit"
                                disabled={!adminNewMessage.trim()}
                                className="bg-[var(--color-ink)] text-white px-6 hover:opacity-90 disabled:opacity-50 text-sm uppercase tracking-widest font-bold"
                              >
                                Send
                              </button>
                            </form>
                          </>
                        ) : (
                          <div className="flex-1 flex items-center justify-center opacity-50 text-sm uppercase tracking-widest font-semibold p-8 text-center">
                            Select a chat
                            <br />
                            to start messaging
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isClientDashboardOpen &&
          user &&
          user.email !== "adilk5630@gmail.com" && (
            <ClientDashboard
              user={user}
              onClose={() => setIsClientDashboardOpen(false)}
              onOpenChat={() => setIsChatOpen(true)}
            />
          )}
      </AnimatePresence>

      <ChatWidget isOpen={isChatOpen} setIsOpen={setIsChatOpen} />

      {/* Project Details Modal */}
      <AnimatePresence>
        {selectedPackage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 text-[var(--color-ink)] font-sans"
          >
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => {
                setSelectedPackage(null);
                setSubmitSuccess(false);
              }}
            ></div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[var(--color-bg)] w-full max-w-lg border border-ink p-10 relative z-10 flex flex-col max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => {
                  setSelectedPackage(null);
                  setSubmitSuccess(false);
                  setAttachedFile(null);
                }}
                className="absolute top-6 right-6 hover:opacity-50 transition-opacity p-2 text-[var(--color-ink)]"
              >
                <X size={24} />
              </button>

              {submitSuccess ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 border border-ink rounded-full flex items-center justify-center mx-auto mb-6 bg-[var(--color-ink)] text-[var(--color-bg)]">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="font-serif text-3xl mb-4">Request Sent</h3>
                  <p className="text-sm opacity-60 mb-10 font-light">
                    Thank you! I will review your project details and get back
                    to you shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedPackage(null);
                      setSubmitSuccess(false);
                      setAttachedFile(null);
                    }}
                    className="px-10 py-4 bg-[var(--color-ink)] text-[var(--color-bg)] text-[10px] uppercase tracking-widest font-bold hover:opacity-90"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-serif text-3xl mb-2">Project Inquiry</h3>
                  <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 mb-8 pb-4 border-b border-ink">
                    {selectedPackage.category} - {selectedPackage.name} Package
                    ({selectedPackage.price})
                  </p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setIsSubmitting(true);

                      const formData = new FormData(e.currentTarget);
                      const name = formData.get("name") as string;
                      const email = formData.get("email") as string;
                      const details = formData.get("details") as string;

                      let finalDetails = details;
                      if (attachedFile) {
                        finalDetails += `\n\n[Note: Client intends to attach file: "${attachedFile.name}"]`;
                      }

                      try {
                        const submissionData: any = {
                          name,
                          email,
                          packageCategory: selectedPackage.category,
                          packageName: selectedPackage.name,
                          packagePrice: selectedPackage.price,
                          details: finalDetails,
                          createdAt: serverTimestamp(),
                          status: 'pending',
                        };
                        if (user) {
                          submissionData.clientId = user.uid;
                        }

                        await addDoc(
                          collection(db, "inquiries"),
                          submissionData,
                        );
                        setSubmitSuccess(true);
                      } catch (error) {
                        console.error("Error submitting inquiry: ", error);
                        alert("Something went wrong. Please try again.");
                      } finally {
                        setIsSubmitting(false);
                        setAttachedFile(null);
                      }
                    }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest font-bold mb-3">
                          Your Name
                        </label>
                        <input
                          name="name"
                          required
                          type="text"
                          defaultValue={user?.displayName || ""}
                          className="w-full bg-transparent border border-ink px-4 py-3 text-sm focus:outline-none focus:bg-black/5 transition-colors text-[var(--color-ink)]"
                          placeholder="e.g. John Doe"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest font-bold mb-3">
                          Email Address
                        </label>
                        <input
                          name="email"
                          required
                          type="email"
                          defaultValue={user?.email || ""}
                          className="w-full bg-transparent border border-ink px-4 py-3 text-sm focus:outline-none focus:bg-black/5 transition-colors text-[var(--color-ink)]"
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest font-bold mb-3">
                        Project Details & Requirements
                      </label>
                      <textarea
                        name="details"
                        required
                        rows={5}
                        className="w-full bg-transparent border border-ink px-4 py-3 text-sm focus:outline-none focus:bg-black/5 transition-colors resize-none text-[var(--color-ink)]"
                        placeholder="Describe your brand, style preferences, and any specific needs..."
                      ></textarea>
                    </div>
                    <div>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 px-6 py-3 border border-ink text-[10px] uppercase tracking-widest font-bold cursor-pointer hover:bg-[var(--color-ink)] hover:text-[var(--color-bg)] transition-colors">
                          <Upload size={14} />
                          {attachedFile ? "Change File" : "Attach File"}
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) =>
                              setAttachedFile(e.target.files?.[0] || null)
                            }
                          />
                        </label>
                        {attachedFile && (
                          <span className="text-xs opacity-60 truncate max-w-[200px]">
                            {attachedFile.name}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      disabled={isSubmitting}
                      type="submit"
                      className="w-full mt-4 bg-[var(--color-ink)] text-[var(--color-bg)] py-4 text-[10px] uppercase tracking-widest font-bold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Send Request"
                      )}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
