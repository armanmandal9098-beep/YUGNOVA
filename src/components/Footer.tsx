import { Lock } from 'lucide-react';
import type { SiteSettings } from '../types';
import { STUDIO_SERVICES } from '../data/seedData';

interface FooterProps {
  settings: SiteSettings;
  onNavigateSection: (id: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({
  settings,
  onNavigateSection,
  onOpenAdmin,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#040407] border-t border-white/10 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-5 space-y-3">
            <p className="font-display text-lg font-semibold tracking-[0.14em] text-white">
              YUGNOVA
            </p>
            <p className="text-sm text-zinc-300">Innovating Beyond Tomorrow.</p>
            <p className="text-xs font-medium tracking-wider text-violet-300">
              {settings.locationLabel}
            </p>
            <p className="text-sm text-zinc-500 max-w-sm pt-2 leading-relaxed">
              Designing and engineering websites, web applications, Android apps, and iOS
              products from India for ambitious teams worldwide.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              {['home', 'projects', 'services', 'about', 'contact'].map((sec) => (
                <li key={sec}>
                  <a
                    href={`#${sec}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(sec);
                    }}
                    className="hover:text-white transition-colors capitalize"
                  >
                    {sec}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Services
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              {STUDIO_SERVICES.slice(0, 5).map((srv) => (
                <li key={srv.number}>
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('services');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {srv.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Connect
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.contactEmail}
                </a>
              </li>
              {settings.socialLinkedin && (
                <li>
                  <a
                    href={settings.socialLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
              )}
              {settings.socialGithub && (
                <li>
                  <a
                    href={settings.socialGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    GitHub
                  </a>
                </li>
              )}
              {settings.socialInstagram && (
                <li>
                  <a
                    href={settings.socialInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {settings.socialX && (
                <li>
                  <a
                    href={settings.socialX}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    X / Twitter
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Admin Console Link */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>&copy; {year} YUGNOVA Digital Innovation Studio. All rights reserved.</p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin Console
          </button>
        </div>
      </div>
    </footer>
  );
}
