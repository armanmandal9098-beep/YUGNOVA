import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { STUDIO_SERVICES } from '../data/seedData';
import { formatINR } from '../utils/format';
import { Tilt3DCard } from './Tilt3DCard';

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative py-24 sm:py-28 bg-[#06060b] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-wider text-violet-400">
              Engineering Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Full-Spectrum Digital Product Engineering
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Every engagement combines dedicated product design, clean TypeScript or native
              mobile engineering, and long-term scalability.
            </p>
          </div>
          <p className="text-xs text-zinc-500 font-mono">
            7 Core Disciplines · Bespoke &amp; Retainer Models
          </p>
        </div>

        {/* Asymmetric 12-col bento grid for 7 services */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STUDIO_SERVICES.map((service, index) => {
            const isMarquee = index === 0 || index === 4;
            return (
              <motion.div
                key={service.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={isMarquee ? 'lg:col-span-2' : 'lg:col-span-1'}
              >
                <Tilt3DCard
                  maxTilt={5}
                  className="h-full rounded-2xl border border-white/10 hover:border-violet-500/40 bg-[#0a0b13] p-7 flex flex-col justify-between gap-6 transition-colors duration-200"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs text-violet-400 tabular-nums">
                        {service.number}.
                      </span>
                      <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        From {formatINR(service.startingInr)}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
                      {service.title}
                    </h3>

                    <p className="text-sm text-zinc-400 leading-relaxed max-w-xl">
                      {service.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-zinc-500">{service.deliverables}</span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      Request Scope
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
