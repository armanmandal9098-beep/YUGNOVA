import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ExternalLink, MessageSquare, ShoppingBag, X } from 'lucide-react';
import type { Project } from '../types';
import { formatINR } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
  onBuyNow: (project: Project) => void;
  onContactWithProject: (project: Project) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onBuyNow,
  onContactWithProject,
}: ProjectDetailModalProps) {
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    if (project) {
      setActiveImage(project.thumbnailUrl);
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const gallery = project
    ? Array.from(new Set([project.thumbnailUrl, ...project.galleryUrls].filter(Boolean)))
    : [];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            key={project.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-detail-title"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-2xl border border-white/15 bg-[#090a12] shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2 text-xs text-zinc-400 min-w-0">
                <span className="text-violet-300 font-medium">{project.category}</span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span>{project.deliveryEstimate}</span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span className={project.available ? 'text-emerald-400' : 'text-amber-400'}>
                  {project.available ? 'Available for Commission' : 'Waitlist / Custom Booking'}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left: Gallery */}
              <div className="lg:col-span-7 space-y-4">
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-[#0d0f1a]">
                  <ResilientImage
                    src={activeImage || project.thumbnailUrl}
                    alt={project.title}
                    title={project.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {gallery.length > 1 && (
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                    {gallery.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        className={`aspect-[4/3] rounded-lg overflow-hidden border transition-all ${
                          activeImage === imgUrl
                            ? 'border-violet-500 ring-2 ring-violet-500/30'
                            : 'border-white/10 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <ResilientImage
                          src={imgUrl}
                          alt={`${project.title} preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Details & Conversion */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div className="space-y-6">
                  <div>
                    <h2
                      id="project-detail-title"
                      className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight"
                    >
                      {project.title}
                    </h2>
                    <p className="text-sm text-zinc-300 leading-relaxed mt-3">
                      {project.description}
                    </p>
                  </div>

                  {/* Features */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Included Deliverables
                    </h3>
                    <ul className="space-y-2">
                      {project.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-200">
                          <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech Stack */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Technology Stack
                    </h3>
                    <p className="font-mono text-xs text-zinc-300 leading-relaxed">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>

                  {project.livePreviewUrl && (
                    <a
                      href={project.livePreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200 transition-colors"
                    >
                      Open Live Preview
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {/* Pricing & Purchase CTAs */}
                <div className="pt-5 border-t border-white/10 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-xs text-zinc-400">Project Investment</p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Customization &amp; deployment included
                      </p>
                    </div>
                    <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                      {formatINR(project.priceInr)}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBuyNow(project);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Purchase / Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onContactWithProject(project);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-100 text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Discuss Custom Scope
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
