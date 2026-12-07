import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import type { Project, SiteSettings } from '../types';
import { createPurchaseEnquiry } from '../services/firestoreService';
import { formatINR, isValidEmail, normalizeWhatsappHref } from '../utils/format';

interface PurchaseEnquiryModalProps {
  project: Project | null;
  siteSettings: SiteSettings;
  onClose: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function PurchaseEnquiryModal({
  project,
  siteSettings,
  onClose,
  onNotify,
}: PurchaseEnquiryModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setErrorMsg(null);
      setCreatedOrderId(null);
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!isValidEmail(customerEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (customerPhone.trim().length < 5) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      const orderId = await createPurchaseEnquiry({
        projectId: project.id,
        projectTitle: project.title,
        projectCategory: project.category,
        quotedPriceInr: project.priceInr,
        customerName,
        customerEmail,
        customerPhone,
        companyName,
        notes,
      });
      setCreatedOrderId(orderId);
      onNotify(
        'success',
        'Purchase Enquiry Recorded',
        `Reference ${orderId} saved. Our team will reach out with next steps.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit purchase enquiry.';
      setErrorMsg(msg);
      onNotify('error', 'Enquiry Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="purchase-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            key="purchase-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#090a12] shadow-2xl overflow-hidden my-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <h2
                  id="purchase-modal-title"
                  className="font-display text-lg font-semibold text-white"
                >
                  Purchase Enquiry &amp; Order Reservation
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Creates an enquiry record — no online payment is charged now.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close purchase dialog"
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createdOrderId ? (
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      Enquiry Registered Successfully
                    </h3>
                    <p className="text-sm text-zinc-300 mt-1 leading-relaxed">
                      Your purchase enquiry for <strong className="text-white">{project.title}</strong> has been logged with YUGNOVA. Our engineering lead will contact you to finalize customization and issue a Razorpay invoice link.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Reference ID</span>
                    <span className="font-mono text-white">{createdOrderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Quoted Price</span>
                    <span className="font-mono text-white tabular-nums">
                      {formatINR(project.priceInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Payment State</span>
                    <span className="text-violet-300">Enquiry Only (Razorpay Ready)</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={normalizeWhatsappHref(
                      siteSettings.whatsappNumber,
                      `Hi YUGNOVA, I submitted purchase enquiry ${createdOrderId} for ${project.title}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
                  >
                    Fast-Track on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl border border-white/15 hover:bg-white/5 text-zinc-200 text-sm font-medium transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Summary Strip */}
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-violet-300">{project.category}</p>
                    <p className="font-display text-base font-semibold text-white truncate">
                      {project.title}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-lg font-semibold text-white tabular-nums">
                      {formatINR(project.priceInr)}
                    </p>
                    <p className="text-[11px] text-zinc-400">{project.deliveryEstimate}</p>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200 leading-relaxed"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="aarav@company.in"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Company / Brand (Optional)
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Acme Technologies"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Customization &amp; Deployment Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your brand guidelines, domain, or timeline goals..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
                  />
                </div>

                <div className="flex items-start gap-2.5 text-xs text-zinc-400 bg-white/[0.02] rounded-lg p-3 border border-white/5">
                  <ShieldCheck className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>
                    This logs an official <strong className="text-zinc-200">Purchase Enquiry</strong> (status: <span className="font-mono">enquiry_only</span>). Payment via Razorpay invoice is initiated only after scope confirmation.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-lg border border-white/10 text-sm text-zinc-300 hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Submitting Enquiry...' : 'Confirm Purchase Enquiry'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
