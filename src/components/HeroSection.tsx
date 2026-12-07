import { motion } from 'motion/react';
import { ArrowRight, Compass } from 'lucide-react';
import { Hero3DCanvas } from './Hero3DCanvas';

interface HeroSectionProps {
  locationLabel: string;
  onExploreProjects: () => void;
  onStartProject: () => void;
}

export function HeroSection({
  locationLabel,
  onExploreProjects,
  onStartProject,
}: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden bg-[#050508] bg-architectural-grid"
    >
      {/* Ambient radial lighting backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-obsidian-radial pointer-events-none"
      />

      {/* Interactive Three.js 3D Architectural Sculpture */}
      <Hero3DCanvas />

      {/* Subtle edge gradient scrim for high-contrast typography legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#050508]/90 via-[#050508]/55 to-transparent pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl space-y-8">
          {/* Unboxed clean brand identity eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium tracking-wide text-zinc-400"
          >
            <span className="text-white font-display tracking-[0.14em]">YUGNOVA</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span>Innovating Beyond Tomorrow.</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span className="text-violet-300">{locationLabel}</span>
          </motion.div>

          {/* Dominant Display Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-tight leading-[1.08] text-white [text-wrap:balance]"
          >
            We Build Digital Experiences Beyond Tomorrow.
          </motion.h1>

          {/* Supporting Narrative */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl"
          >
            From powerful websites to innovative mobile applications, we turn ambitious
            ideas into extraordinary digital products.
          </motion.p>

          {/* Primary & Secondary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <button
              type="button"
              onClick={onExploreProjects}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium shadow-[0_0_32px_rgba(124,58,237,0.4)] transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <Compass className="w-4 h-4" />
              Explore Projects
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={onStartProject}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-100 text-sm font-medium transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              Start a Project
            </button>
          </motion.div>

          {/* Quiet Capability Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.34 }}
            className="pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-xl"
          >
            <div>
              <p className="font-mono text-xs text-zinc-500">Web Platforms</p>
              <p className="text-sm font-medium text-zinc-200 mt-1">React &amp; Next.js</p>
            </div>
            <div>
              <p className="font-mono text-xs text-zinc-500">Android Apps</p>
              <p className="text-sm font-medium text-zinc-200 mt-1">Kotlin &amp; Compose</p>
            </div>
            <div>
              <p className="font-mono text-xs text-zinc-500">iOS Apps</p>
              <p className="text-sm font-medium text-zinc-200 mt-1">Swift &amp; SwiftUI</p>
            </div>
            <div>
              <p className="font-mono text-xs text-zinc-500">Spatial UI</p>
              <p className="text-sm font-medium text-zinc-200 mt-1">Three.js &amp; Systems</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
