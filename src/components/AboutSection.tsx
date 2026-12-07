import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { ABOUT_STUDIO_IMAGE } from '../data/seedData';
import type { SiteSettings } from '../types';
import { ResilientImage } from './ResilientImage';

interface AboutSectionProps {
  settings: SiteSettings;
}

function AnimatedStat({
  target,
  suffix = '',
  label,
}: {
  target: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setValue(target);
      return;
    }

    let raf = 0;
    const duration = 900;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <div ref={ref} className="py-5 px-6 border-t sm:border-t-0 sm:border-l first:border-t-0 first:sm:border-l-0 border-white/10">
      <p className="font-mono text-3xl sm:text-4xl font-semibold text-white tabular-nums">
        {value}
        {suffix}
      </p>
      <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">{label}</p>
    </div>
  );
}

export function AboutSection({ settings }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative py-24 sm:py-28 bg-[#050508] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Balanced 2-Column Studio Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Narrative & Mission/Vision */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between space-y-8"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-violet-400">
                <span>About YUGNOVA</span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span className="text-zinc-400">{settings.locationLabel}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-white [text-wrap:balance]">
                {settings.aboutTitle}
              </h2>

              <p className="text-base text-zinc-300 leading-relaxed">
                {settings.aboutDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-white/10">
              <div className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-white">Our Mission</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{settings.mission}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-white">Our Vision</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{settings.vision}</p>
              </div>
            </div>

            {/* Company Values */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Core Studio Principles
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {settings.values.map((val, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 text-sm text-zinc-200"
                  >
                    <span className="font-mono text-xs text-violet-400">
                      0{i + 1}.
                    </span>
                    <span>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Studio Architectural Photograph */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 rounded-2xl overflow-hidden border border-white/10 bg-[#0b0c14] min-h-[340px]"
          >
            <ResilientImage
              src={ABOUT_STUDIO_IMAGE}
              alt="YUGNOVA digital engineering studio in India"
              title="YUGNOVA Studio"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>

        {/* Full-Width Animated Tabular Statistics Strip */}
        <div className="rounded-2xl border border-white/10 bg-[#090a11] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatedStat
            target={settings.statProjectsDelivered}
            suffix="+"
            label="Digital Products Shipped"
          />
          <AnimatedStat
            target={settings.statCountriesServed}
            suffix="+"
            label="Countries Served Worldwide"
          />
          <AnimatedStat
            target={settings.statClientRetention}
            suffix="%"
            label="Client Retention Rate"
          />
          <AnimatedStat
            target={settings.statAvgDeliveryWeeks}
            suffix=" wks"
            label="Average MVP Launch Time"
          />
        </div>
      </div>
    </section>
  );
}
