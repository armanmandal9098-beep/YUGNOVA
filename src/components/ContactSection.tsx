
import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import type { SiteSettings } from '../types';
import { createContactMessage } from '../services/firestoreService';
import { isValidEmail, normalizeWhatsappHref } from '../utils/format';
import emailjs from '@emailjs/browser';

interface ContactSectionProps {
  settings: SiteSettings;
  prefilledProjectType?: string;
  prefilledNote?: string;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    description?: string
  ) => void;
}

const PROJECT_TYPES = [
  'Website Development',
  'E-commerce Development',
  'Android App Development',
  'iOS App Development',
  'Custom Web Applications',
  'UI/UX Design',
  'Maintenance & Support',
  'Marketplace Product Customization',
];

const BUDGET_RANGES = [
  '₹30,000 – ₹75,000',
  '₹75,000 – ₹1,50,000',
  '₹1,50,000 – ₹3,50,000',
  '₹3,50,000+',
  'Global ($2,000 – $10,000+)',
];

export function ContactSection({
  settings,
  prefilledProjectType,
  prefilledNote,
  onNotify,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [budget, setBudget] = useState(BUDGET_RANGES[1]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledProjectType && PROJECT_TYPES.includes(prefilledProjectType)) {
      setProjectType(prefilledProjectType);
    }
  }, [prefilledProjectType]);

  useEffect(() => {
    if (prefilledNote) {
      setMessage(prefilledNote);
    }
  }, [prefilledNote]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMsg(null);

    // Form validation
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (phone.trim().length < 5) {
      setErrorMsg('Please provide a valid phone or WhatsApp number.');
      return;
    }

    if (message.trim().length < 5) {
      setErrorMsg('Please tell us a little about your project goals.');
      return;
    }

    setSubmitting(true);

    let emailSent = false;

    try {
      // EmailJS configuration
      const serviceId = "service_dg9jsia";
const templateId = "template_b7h3ye6";
const publicKey = "N69OfjY6XgkIRlHZb";
      if (!serviceId || !templateId || !publicKey) {
        throw new Error(
          'Email service is not configured. Please check your .env file.'
        );
      }

      // Send enquiry to YUGNOVA Gmail
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: name.trim(),
          from_email: email.trim(),
          phone: phone.trim(),
          project_type: projectType,
          budget: budget,
          message: message.trim(),
        },
        publicKey
      );

      emailSent = true;

      // Save enquiry in Firebase Firestore
      const id = await createContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        projectType,
        budget,
        message: message.trim(),
      });

      // Success: EmailJS and Firestore both completed
      setSubmittedId(id);

      setName('');
      setEmail('');
      setPhone('');
      setMessage('');

      onNotify(
        'success',
        'Enquiry Sent Successfully',
        'Your enquiry was submitted by email and saved securely. We will contact you soon.'
      );

    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not send enquiry.';

      if (emailSent) {
        setErrorMsg(
          'Your email was sent, but saving the enquiry to our database failed. Please do not submit again immediately. Contact YUGNOVA directly if needed.'
        );

        onNotify(
          'info',
          'Email Sent - Database Issue',
          'Your email was sent, but the database could not save the enquiry.'
        );
      } else {
        setErrorMsg(msg);

        onNotify(
          'error',
          'Email Submission Failed',
          msg
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-28 bg-[#06060b] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Left Column: Studio Direct Channels */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-wider text-violet-400">
                Start a Conversation
              </p>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
                Let&apos;s Architect Your Next Digital Product
              </h2>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Share your timeline, target platform, and goals. Every enquiry goes directly
                to our engineering &amp; product leads in India.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-start gap-4 p-5 rounded-2xl border border-white/10 bg-[#090a12] hover:border-violet-500/40 transition-colors group"
              >
                <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-300 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-zinc-400">Direct Email</p>
                  <p className="text-sm sm:text-base font-medium text-white group-hover:text-violet-300 transition-colors truncate">
                    {settings.contactEmail}
                  </p>
                </div>
              </a>

              <a
                href={normalizeWhatsappHref(
                  settings.whatsappNumber,
                  'Hi YUGNOVA team, I would like to discuss a digital project.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-5 rounded-2xl border border-white/10 bg-[#090a12] hover:border-emerald-500/40 transition-colors group"
              >
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-300 shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-zinc-400">WhatsApp Studio Desk</p>
                  <p className="text-sm sm:text-base font-medium text-white group-hover:text-emerald-300 transition-colors">
                    {settings.contactPhone}
                  </p>
                </div>
              </a>
            </div>

            <p className="text-xs text-zinc-500">
              {settings.locationLabel}
            </p>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#090a12] p-6 sm:p-8">
            {submittedId ? (
              <div className="py-8 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />

                  <div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      Thank You — Enquiry Received
                    </h3>

                    <p className="text-sm text-zinc-300 mt-1.5 leading-relaxed">
                      Your enquiry has been emailed to YUGNOVA and saved securely.
                      Reference ID:{' '}
                      <span className="font-mono text-zinc-100">
                        {submittedId}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSubmittedId(null);
                    setErrorMsg(null);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-white/15 hover:bg-white/5 text-sm font-medium text-white transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Your Name *
                    </label>

                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Verma"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Email Address *
                    </label>

                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@venture.io"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Phone / WhatsApp *
                    </label>

                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Project Type *
                    </label>

                    <select
                      id="contact-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                    >
                      {PROJECT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-budget"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Estimated Budget *
                  </label>

                  <select
                    id="contact-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  >
                    {BUDGET_RANGES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Project Brief *
                  </label>

                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe what you want to build, target launch window, and key features..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}

                  {submitting
                    ? 'Sending Enquiry...'
                    : 'Submit Project Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
