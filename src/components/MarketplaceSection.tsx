import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { PROJECT_CATEGORIES, type Project, type ProjectCategory } from '../types';
import { formatINR } from '../utils/format';
import { Tilt3DCard } from './Tilt3DCard';
import { ResilientImage } from './ResilientImage';

interface MarketplaceSectionProps {
  projects: Project[];
  loading: boolean;
  usingSamplePreview: boolean;
  onViewDetails: (project: Project) => void;
  onBuyNow: (project: Project) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export function MarketplaceSection({
  projects,
  loading,
  usingSamplePreview,
  onViewDetails,
  onBuyNow,
}: MarketplaceSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceInr - b.priceInr;
      if (sortBy === 'price-desc') return b.priceInr - a.priceInr;
      if (sortBy === 'featured') {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.priceInr - b.priceInr;
      }
      return 0;
    });
  }, [projects, selectedCategory, searchQuery, sortBy]);

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-28 bg-[#050508] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-wider text-violet-400">
              Digital Product Marketplace
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Ready-to-Launch Products &amp; Bespoke Architectures
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Explore turnkey websites, cloud web applications, Android &amp; iOS apps, and
              design systems crafted by YUGNOVA with transparent INR pricing.
            </p>
          </div>
          {usingSamplePreview && (
            <p className="text-xs text-zinc-500">
              Showing curated studio showcase catalog
            </p>
          )}
        </div>

        {/* Filter Bar: Categories + Search + Sort */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-2 border-b border-white/10">
          {/* Category Segmented Controls */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(['All', ...PROJECT_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-violet-600 text-white shadow-[0_0_16px_rgba(124,58,237,0.3)]'
                      : 'bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.07]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or tech stack..."
                aria-label="Search projects"
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#0b0c14] border border-white/10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-zinc-500 absolute left-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort projects"
                className="w-full sm:w-auto pl-9 pr-8 py-2 rounded-lg bg-[#0b0c14] border border-white/10 text-sm text-zinc-200 focus:outline-none focus:border-violet-500 transition-colors appearance-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Latest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Project Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-white/10 bg-[#0a0b12] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-white/[0.04]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-28 bg-white/[0.06] rounded" />
                  <div className="h-5 w-3/4 bg-white/[0.08] rounded" />
                  <div className="h-10 w-full bg-white/[0.04] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0a0b12] p-12 text-center space-y-4">
            <p className="font-display text-lg font-medium text-white">
              No projects match your current filter
            </p>
            <p className="text-sm text-zinc-400">
              Try clearing your search query or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-medium text-white transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project, index) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <Tilt3DCard className="h-full rounded-2xl border border-white/10 hover:border-violet-500/40 bg-[#090a11] overflow-hidden flex flex-col transition-colors duration-200">
                  {/* Thumbnail */}
                  <button
                    type="button"
                    onClick={() => onViewDetails(project)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#0e101c] text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  >
                    <ResilientImage
                      src={project.thumbnailUrl}
                      alt={project.title}
                      title={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#090a11] via-transparent to-transparent opacity-65"
                    />
                  </button>

                  {/* Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      {/* Quiet unboxed metadata with typographic separators */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                        <span className="text-violet-300 font-medium">{project.category}</span>
                        <span aria-hidden="true" className="text-zinc-600">·</span>
                        <span>{project.deliveryEstimate}</span>
                        {project.featured && (
                          <>
                            <span aria-hidden="true" className="text-zinc-600">·</span>
                            <span className="text-blue-300">Featured</span>
                          </>
                        )}
                        {!project.available && (
                          <>
                            <span aria-hidden="true" className="text-zinc-600">·</span>
                            <span className="text-amber-400">Booked / Waitlist</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-xl font-semibold text-white tracking-tight">
                        {project.title}
                      </h3>

                      <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">
                        {project.shortDescription}
                      </p>

                      {/* Clean unboxed tech stack */}
                      <p className="font-mono text-xs text-zinc-500 pt-1 truncate">
                        {project.technologies.slice(0, 4).join(' · ')}
                        {project.technologies.length > 4
                          ? ` +${project.technologies.length - 4}`
                          : ''}
                      </p>
                    </div>

                    {/* Price + Actions */}
                    <div className="pt-4 border-t border-white/10 space-y-4">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-xs text-zinc-500">Starting Investment</span>
                        <span className="font-mono text-lg font-semibold text-white tabular-nums">
                          {formatINR(project.priceInr)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onViewDetails(project)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-white/12 bg-white/[0.03] hover:bg-white/[0.08] text-zinc-100 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                        >
                          View Details
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onBuyNow(project)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
