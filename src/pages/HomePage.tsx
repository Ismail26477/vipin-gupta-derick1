import { Link } from "react-router-dom";
import {
  ArrowRight, Truck, Shield, Headphones, Star,
  ChevronRight, ChevronLeft, Mail, Tag, Luggage,
  Backpack, ShoppingBag, Package, Briefcase, Grid3X3
} from "lucide-react";
import {
  getFeaturedProducts, getTrendingProducts, getDiscountedProducts,
  initializeProducts, getProductsByCategory, getProducts
} from "@/data/products";
import type { Product } from "@/data/products";
import RecentlyViewed from "@/components/RecentlyViewed";
import BrandsShowcase from "@/components/BrandsShowcase";
import NewArrivalsCountdown from "@/components/NewArrivalsCountdown";
import NotificationBanner from "@/components/NotificationBanner";
import SalePopup from "@/components/SalePopup";
import ProductCard from "@/components/ProductCard";
import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
};

const heroSlides = [
  {
    image: "/images/hero-trolley-1.jpg",
    badge: "🧳 Premium Travel Collection",
    title: (<>Travel in Style<br /><span className="text-accent">Your Perfect Journey.</span></>),
    desc: "Discover premium trolley bags and luggage collections designed for modern travelers. Durable, lightweight, and stylish for every trip.",
    cta: { text: "Shop Now", to: "/category/luggage" },
    cta2: { text: "View Deals", to: "/deals" },
  },
  {
    image: "/images/hero-trolley-2.jpg",
    badge: "✈️ Holiday Luggage Sale",
    title: (<>Cabin & Medium Bags<br /><span className="text-accent">Up to 20% Off</span></>),
    desc: "Perfect trolley bags for short getaways and business trips. TSA-approved locks and 360° spinner wheels included.",
    cta: { text: "Cabin Size", to: "/category/luggage" },
    cta2: { text: "All Luggage", to: "/shop" },
  },
  {
    image: "/images/hero-trolley-3.jpg",
    badge: "🌍 Travel Sets",
    title: (<>Complete Travel<br /><span className="text-accent">3-in-1 & 4-in-1 Sets!</span></>),
    desc: "Matched luggage sets for the entire family. Expandable compartments and premium build quality for peace of mind.",
    cta: { text: "Shop Sets", to: "/category/luggage" },
    cta2: { text: "All Deals", to: "/deals" },
  },
];

const CATEGORY_META: Record<string, { label: string; icon: any; gradient: string; emoji: string }> = {
  luggage:    { label: "Luggage",      icon: Luggage,     gradient: "from-blue-500 to-blue-700",    emoji: "🧳" },
  backpack:   { label: "Backpacks",    icon: Backpack,    gradient: "from-emerald-500 to-teal-700", emoji: "🎒" },
  handbag:    { label: "Handbags",     icon: ShoppingBag, gradient: "from-pink-500 to-rose-700",    emoji: "👜" },
  trolley:    { label: "Trolley Bags", icon: Package,     gradient: "from-orange-500 to-amber-700", emoji: "🧳" },
  briefcase:  { label: "Briefcases",   icon: Briefcase,   gradient: "from-violet-500 to-purple-700",emoji: "💼" },
  travel:     { label: "Travel Gear",  icon: Tag,         gradient: "from-cyan-500 to-sky-700",     emoji: "✈️" },
};

function getCategoryMeta(slug: string) {
  const key = slug.toLowerCase();
  return CATEGORY_META[key] || {
    label: slug.charAt(0).toUpperCase() + slug.slice(1),
    icon: Grid3X3,
    gradient: "from-slate-500 to-slate-700",
    emoji: "📦",
  };
}

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [deals, setDeals] = useState<Product[]>([]);
  const [categoryGroups, setCategoryGroups] = useState<{ slug: string; products: Product[] }[]>([]);
  const [uniqueCategories, setUniqueCategories] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  useEffect(() => {
    const loadProducts = async () => {
      await initializeProducts();
      const allProds = getProducts();
      if (allProds.length === 0) return; // still loading, retry will handle it

      setFeatured(getFeaturedProducts().slice(0, 8));
      setTrending(getTrendingProducts().slice(0, 8));
      setDeals(getDiscountedProducts().slice(0, 6));

      const slugSet = new Set<string>();
      allProds.forEach((p) => { if (p.category) slugSet.add(p.category.toLowerCase()); });
      const slugs = Array.from(slugSet);
      setUniqueCategories(slugs);

      const groups = slugs
        .map((slug) => ({ slug, products: getProductsByCategory(slug).slice(0, 8) }))
        .filter((g) => g.products.length > 0);
      setCategoryGroups(groups);
    };

    loadProducts();
    // Retry at 2s and 5s for Netlify cold starts
    const t1 = setTimeout(loadProducts, 2000);
    const t2 = setTimeout(loadProducts, 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { toast.success("Subscribed successfully!"); setEmail(""); }
  };

  return (
    <div>
      {/* Hero Slider */}
      <section className="relative overflow-hidden">
        <div className="relative w-full" style={{ height: "clamp(200px, 40vw, 400px)" }}>
          <motion.div
            className="flex absolute inset-0"
            animate={{ x: `-${currentSlide * 100}%` }}
            transition={{ type: "tween", duration: 0.5, ease: "easeInOut" }}
          >
            {heroSlides.map((s, i) => (
              <div key={i} className="relative w-full shrink-0 h-full">
                <img src={s.image} alt="Hero banner" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/70 to-transparent" />
                <div className="container relative h-full flex items-center">
                  <div className="max-w-xl py-6">
                    <span className="inline-block bg-accent text-accent-foreground text-[10px] md:text-xs font-bold px-2.5 py-0.5 rounded-full mb-3">{s.badge}</span>
                    <h1 className="font-heading text-2xl md:text-4xl font-bold mb-2 leading-tight text-primary-foreground">{s.title}</h1>
                    <p className="text-primary-foreground/80 mb-4 text-xs md:text-sm max-w-md line-clamp-2">{s.desc}</p>
                    <div className="flex flex-wrap gap-2">
                      <Link to={s.cta.to} className="inline-flex items-center gap-1.5 bg-accent text-accent-foreground px-4 py-2 md:px-5 md:py-2.5 rounded-lg font-heading font-semibold text-xs md:text-sm hover:opacity-90 transition-opacity">
                        {s.cta.text} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link to={s.cta2.to} className="inline-flex items-center gap-1.5 border border-primary-foreground/30 text-primary-foreground px-4 py-2 md:px-5 md:py-2.5 rounded-lg font-heading font-semibold text-xs md:text-sm hover:bg-primary-foreground/10 transition-colors">
                        {s.cta2.text}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
        <div className="absolute bottom-3 right-4 md:bottom-6 md:right-8 flex items-center gap-2 z-10">
          <button onClick={prevSlide} className="w-7 h-7 rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/40 flex items-center justify-center text-primary-foreground transition-colors">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <div className="flex gap-1">
            {heroSlides.map((_, i) => (
              <button key={i} onClick={() => setCurrentSlide(i)}
                className={`h-1.5 rounded-full transition-all ${i === currentSlide ? "bg-accent w-5" : "bg-primary-foreground/40 w-1.5"}`}
              />
            ))}
          </div>
          <button onClick={nextSlide} className="w-7 h-7 rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/40 flex items-center justify-center text-primary-foreground transition-colors">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="border-b border-border bg-card">
        <div className="container py-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: Truck,       text: "Free Delivery",   sub: "On orders above ₹999" },
              { icon: Shield,      text: "Secure Payment",  sub: "100% protected" },
              { icon: Headphones,  text: "24/7 Support",    sub: "Dedicated help" },
              { icon: Star,        text: "Best Quality",    sub: "Genuine products" },
            ].map(({ icon: Icon, text, sub }) => (
              <div key={text} className="flex items-center gap-2">
                <Icon className="w-6 h-6 text-primary shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold">{text}</p>
                  <p className="text-[9px] text-muted-foreground">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          SHOP BY CATEGORY — Proper Section
      ════════════════════════════════════════════ */}
      <section className="py-8 md:py-14 bg-background">
        <div className="container">
          <motion.div {...fadeUp} className="mb-7 text-center">
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-accent bg-accent/10 px-3 py-1 rounded-full mb-2">
              Browse Our Collection
            </span>
            <h2 className="font-heading text-xl md:text-3xl font-bold">Shop by Category</h2>
            <p className="text-muted-foreground text-xs md:text-sm mt-1.5 max-w-sm mx-auto">
              From cabin luggage to full travel sets — find exactly what you need.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
            {(uniqueCategories.length > 0 ? uniqueCategories : Object.keys(CATEGORY_META)).map((slug, idx) => {
              const meta = getCategoryMeta(slug);
              const Icon = meta.icon;
              const count = categoryGroups.find((g) => g.slug === slug)?.products.length ?? 0;
              return (
                <motion.div key={slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                >
                  <Link to={`/category/${slug}`}
                    className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-200 p-4 md:p-5 text-center"
                  >
                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center shadow-md group-hover:scale-110 group-hover:shadow-lg transition-all duration-200`}>
                      <Icon className="w-6 h-6 md:w-7 md:h-7 text-white" />
                    </div>
                    <div>
                      <p className="font-heading font-semibold text-xs md:text-sm text-foreground group-hover:text-primary transition-colors leading-tight">{meta.label}</p>
                      {count > 0 && <p className="text-[10px] text-muted-foreground mt-0.5">{count} items</p>}
                    </div>
                  </Link>
                </motion.div>
              );
            })}

            {/* All Products card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (uniqueCategories.length || Object.keys(CATEGORY_META).length) * 0.06 }}
            >
              <Link to="/shop"
                className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-primary/30 hover:border-primary bg-primary/5 hover:bg-primary/10 transition-all duration-200 p-4 md:p-5 text-center"
              >
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-200">
                  <Grid3X3 className="w-6 h-6 md:w-7 md:h-7 text-primary" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-xs md:text-sm text-primary leading-tight">All Products</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">View entire shop</p>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-6 md:py-10 bg-secondary/50">
        <div className="container">
          <motion.div {...fadeUp} className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg md:text-xl font-bold">Featured Products</h2>
            <Link to="/shop" className="text-primary text-sm flex items-center gap-1 hover:underline">See All <ChevronRight className="w-4 h-4" /></Link>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Deals Banner */}
      <section className="py-6 md:py-10">
        <div className="container">
          <motion.div {...fadeUp} className="bg-gradient-to-r from-destructive to-accent rounded-2xl p-5 md:p-8 text-center">
            <h2 className="font-heading text-xl md:text-2xl font-bold text-primary-foreground mb-1.5">⚡ Flash Deals</h2>
            <p className="text-primary-foreground/80 text-xs mb-3">Up to 40% off on top products. Limited time only!</p>
            <Link to="/deals" className="inline-flex items-center gap-2 bg-card text-foreground px-5 py-2 rounded-lg font-heading font-semibold text-sm hover:opacity-90 transition-opacity">
              Shop Deals <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* New Arrivals Countdown */}
      <NewArrivalsCountdown />

      {/* ════════════════════════════════════════════
          PRODUCTS BY CATEGORY — one section per category
      ════════════════════════════════════════════ */}
      {categoryGroups.map(({ slug, products }, idx) => {
        const meta = getCategoryMeta(slug);
        const Icon = meta.icon;
        return (
          <section key={slug} className={`py-6 md:py-10 ${idx % 2 === 0 ? "bg-secondary/40" : "bg-background"}`}>
            <div className="container">
              <motion.div {...fadeUp} className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center shadow`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-heading text-lg md:text-xl font-bold leading-none">
                      {meta.emoji} {meta.label}
                    </h2>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{products.length} products</p>
                  </div>
                </div>
                <Link to={`/category/${slug}`} className="text-primary text-sm flex items-center gap-1 hover:underline">
                  See All <ChevronRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          </section>
        );
      })}

      {/* Trending Now */}
      <section className="py-6 md:py-10 bg-secondary/50">
        <div className="container">
          <motion.div {...fadeUp} className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg md:text-xl font-bold">Trending Now 🔥</h2>
            <Link to="/shop?filter=trending" className="text-primary text-sm flex items-center gap-1 hover:underline">See All <ChevronRight className="w-4 h-4" /></Link>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
            {trending.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Brands Showcase */}
      <BrandsShowcase />

      {/* Today's Deals */}
      {deals.length > 0 && (
        <section className="py-6 md:py-10">
          <div className="container">
            <motion.div {...fadeUp} className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg md:text-xl font-bold">Today's Deals</h2>
              <Link to="/deals" className="text-primary text-sm flex items-center gap-1 hover:underline">All Deals <ChevronRight className="w-4 h-4" /></Link>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
              {deals.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <RecentlyViewed />
      <NotificationBanner />
      <SalePopup />

      {/* Newsletter */}
      <section className="py-6 md:py-10">
        <div className="container">
          <motion.div {...fadeUp} className="bg-primary rounded-2xl p-5 md:p-8 text-center text-primary-foreground">
            <Mail className="w-8 h-8 mx-auto mb-3 text-accent" />
            <h2 className="font-heading text-lg md:text-xl font-bold mb-1">Stay Updated</h2>
            <p className="text-primary-foreground/70 text-xs mb-4 max-w-md mx-auto">Subscribe to get exclusive deals, new arrivals, and travel tips.</p>
            <form onSubmit={handleNewsletter} className="flex max-w-sm mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-l-lg text-sm text-foreground bg-card border-0 outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" className="bg-accent text-accent-foreground px-4 py-2 rounded-r-lg font-medium text-sm hover:opacity-90 transition-opacity">
                Subscribe
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
