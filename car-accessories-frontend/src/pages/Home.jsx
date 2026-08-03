import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { productApi } from '../api/products';
import { categoryApi } from '../api/categories';

/* Automotive gradient palettes for category tiles */
const CATEGORY_GRADIENTS = [
  'from-red-900 via-red-800 to-red-700',
  'from-zinc-900 via-zinc-800 to-zinc-700',
  'from-stone-900 via-stone-800 to-amber-900',
  'from-slate-900 via-slate-800 to-slate-700',
  'from-neutral-900 via-neutral-800 to-neutral-700',
  'from-gray-900 via-gray-800 to-red-900',
  'from-zinc-900 via-zinc-800 to-stone-700',
  'from-slate-900 via-slate-800 to-zinc-700',
];

/* Automotive SVG icons for category tiles */
const CATEGORY_ICONS = [
  // Steering wheel
  <svg key="0" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2"/><path d="M12 2a10 10 0 0110 10H12V2z" opacity="0.3"/></svg>,
  // Wrench
  <svg key="1" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>,
  // Shield
  <svg key="2" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  // Zap
  <svg key="3" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  // Settings
  <svg key="4" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
  // Gauge
  <svg key="5" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2a10 10 0 100 20 10 10 0 000-20z"/><path d="M12 6v6l4 2"/></svg>,
  // Layers
  <svg key="6" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  // Star
  <svg key="7" className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
];

/* Static testimonials (placeholder — no API call) */
const TESTIMONIALS = [
  {
    id: 1,
    name: 'Rajesh Sharma',
    location: 'Mumbai',
    rating: 5,
    quote: 'Absolutely top-notch quality! The seat covers I ordered fit perfectly and the stitching is premium. Delivery was super fast too.',
  },
  {
    id: 2,
    name: 'Priya Patel',
    location: 'Bangalore',
    rating: 5,
    quote: 'Best car accessories store online. The LED lights completely transformed my car\'s interior. Will definitely order again!',
  },
  {
    id: 3,
    name: 'Arjun Mehta',
    location: 'Delhi',
    rating: 4,
    quote: 'Great selection and competitive prices. The dashboard camera works flawlessly. Customer support was very helpful too.',
  },
];

/* Skeleton loader for product cards */
function ProductSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-card animate-pulse">
      <div className="aspect-[4/3] bg-surface-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-surface-200 rounded-lg w-3/4" />
        <div className="h-5 bg-surface-200 rounded-lg w-1/3" />
      </div>
    </div>
  );
}

export default function Home() {
  const { data: categoriesRes } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryApi.list,
  });

  const { data: featuredRes, isLoading: featuredLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productApi.getFeatured(8),
  });

  const { data: latestRes, isLoading: latestLoading } = useQuery({
    queryKey: ['products', 'latest'],
    queryFn: () => productApi.list({ sort: 'newest', page: 1 }),
  });

  const categories = categoriesRes?.data || [];
  const featured = featuredRes?.data || [];
  const latest = latestRes?.data?.slice(0, 8) || [];

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />

      {/* ═══════════════════════════════════════════════════════════
          HERO SECTION
          ═══════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-brand-dark">
        {/* Decorative background pattern */}
        <div className="absolute inset-0">
          {/* Radial gradient glow */}
          <div className="absolute top-1/2 right-0 w-[600px] h-[600px] -translate-y-1/2 translate-x-1/4 bg-gradient-radial from-brand/20 via-brand/5 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] translate-y-1/3 -translate-x-1/4 bg-gradient-radial from-brand/10 via-transparent to-transparent rounded-full blur-2xl" />
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand/10 border border-brand/20 rounded-full mb-6 animate-fade-in">
              <span className="w-1.5 h-1.5 bg-brand rounded-full animate-pulse" />
              <span className="text-brand text-xs font-semibold tracking-wider uppercase">Premium Quality Accessories</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight animate-fade-in-up">
              Upgrade Your
              <span className="relative inline-block ml-3">
                <span className="text-brand">Ride</span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 120 8" fill="none">
                  <path d="M2 6c20-4 40-4 58-2s40 2 58-2" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
                </svg>
              </span>
              <br />
              <span className="text-gray-300 font-bold">Today</span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-gray-400 leading-relaxed max-w-lg animate-fade-in-up animation-delay-150">
              Discover premium car accessories, handpicked for style, performance, and durability. From interior upgrades to exterior essentials — everything your car deserves.
            </p>

            <div className="mt-10 flex flex-wrap gap-4 animate-fade-in-up animation-delay-300">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 px-8 py-4 bg-brand hover:bg-brand-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-brand/25 hover:-translate-y-0.5"
              >
                Shop Now
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-8 py-4 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/5 hover:border-white/30 transition-all duration-300"
              >
                Browse Categories
              </Link>
            </div>

            {/* Trust badges */}
            <div className="mt-14 flex flex-wrap items-center gap-8 animate-fade-in-up animation-delay-450">
              {[
                { icon: '🚚', label: 'Free Shipping', sub: 'Orders ₹499+' },
                { icon: '🔒', label: 'Secure Payment', sub: '100% Protected' },
                { icon: '↩️', label: 'Easy Returns', sub: '7-Day Policy' },
              ].map((badge) => (
                <div key={badge.label} className="flex items-center gap-3">
                  <span className="text-2xl">{badge.icon}</span>
                  <div>
                    <div className="text-white text-sm font-semibold">{badge.label}</div>
                    <div className="text-gray-500 text-xs">{badge.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SHOP BY CATEGORY
          ═══════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-brand text-sm font-semibold tracking-wider uppercase">Browse</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-700 transition-colors"
          >
            View All
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/2] rounded-2xl bg-surface-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat, index) => (
              <Link
                key={cat.id}
                to={`/shop?category_id=${cat.id}`}
                className={`group relative aspect-[3/2] rounded-2xl overflow-hidden bg-gradient-to-br ${
                  CATEGORY_GRADIENTS[index % CATEGORY_GRADIENTS.length]
                } shadow-card hover:shadow-card-hover transition-all duration-500 hover:-translate-y-1`}
              >
                {/* Decorative icon */}
                <div className="absolute top-4 right-4 opacity-40 group-hover:opacity-60 transition-opacity duration-500 group-hover:scale-110 transform">
                  {CATEGORY_ICONS[index % CATEGORY_ICONS.length]}
                </div>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-white font-bold text-base sm:text-lg leading-tight">
                    {cat.name}
                  </h3>
                  <div className="mt-2 flex items-center gap-1 text-white/60 text-xs font-medium group-hover:text-white/80 transition-colors">
                    Shop now
                    <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>

                {/* Bottom gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FEATURED PRODUCTS
          ═══════════════════════════════════════════════════════════ */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-brand text-sm font-semibold tracking-wider uppercase">Handpicked</span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900">Featured Products</h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-700 transition-colors"
            >
              View All
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          ) : featured.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-4">🏎️</div>
              <p className="text-gray-500 text-lg">No featured products yet.</p>
              <Link to="/shop" className="mt-4 inline-block text-brand font-semibold hover:underline">Browse all products →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          LATEST PRODUCTS
          ═══════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-brand text-sm font-semibold tracking-wider uppercase">Just In</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900">Latest Products</h2>
          </div>
          <Link
            to="/shop?sort=newest"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-700 transition-colors"
          >
            View All
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        </div>

        {latestLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
          </div>
        ) : latest.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">📦</div>
            <p className="text-gray-500 text-lg">No products yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {latest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════
          TESTIMONIALS
          ═══════════════════════════════════════════════════════════ */}
      <section className="bg-brand-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center mb-12">
            <span className="text-brand text-sm font-semibold tracking-wider uppercase">Testimonials</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">What Our Customers Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/[0.08] transition-colors duration-300"
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-4 h-4 ${i < t.rating ? 'text-yellow-400' : 'text-gray-600'}`}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ))}
                </div>

                <p className="text-gray-300 text-sm leading-relaxed mb-6 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-brand to-brand-700 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-white text-sm font-semibold">{t.name}</div>
                    <div className="text-gray-500 text-xs">{t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FOOTER
          ═══════════════════════════════════════════════════════════ */}
      <Footer />
    </div>
  );
}
