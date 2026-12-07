import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Database,
  Edit3,
  FolderKanban,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  Settings,
  ShoppingCart,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import {
  deleteContactMessage,
  deleteOrderEnquiry,
  removeProject,
  saveProject,
  saveSiteSettings,
  seedSampleCatalog,
  subscribeAdminMessages,
  subscribeAdminOrders,
  updateMessageStatus,
  updateOrderStatus,
  uploadProjectImage,
} from '../services/firestoreService';
import {
  PROJECT_CATEGORIES,
  type ContactMessage,
  type MessageStatus,
  type OrderEnquiry,
  type OrderStatus,
  type PaymentStatus,
  type Project,
  type ProjectCategory,
  type SiteSettings,
} from '../types';
import { formatDateShort, formatINR, slugify } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  checkingAdmin: boolean;
  projects: Project[];
  usingSamplePreview: boolean;
  siteSettings: SiteSettings;
  onExitAdmin: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

type AdminTab = 'projects' | 'orders' | 'messages' | 'settings';

interface ProjectFormState {
  id: string | null;
  title: string;
  slug: string;
  category: ProjectCategory;
  shortDescription: string;
  description: string;
  technologiesText: string;
  featuresText: string;
  priceInr: number;
  thumbnailUrl: string;
  galleryUrls: string[];
  featured: boolean;
  available: boolean;
  deliveryEstimate: string;
  livePreviewUrl: string;
}

const EMPTY_FORM: ProjectFormState = {
  id: null,
  title: '',
  slug: '',
  category: 'Websites',
  shortDescription: '',
  description: '',
  technologiesText: 'React, TypeScript, Tailwind CSS',
  featuresText:
    'Responsive desktop & mobile architecture\nSEO & performance optimization\nSource code & deployment handoff',
  priceInr: 75000,
  thumbnailUrl: '/src/assets/images/project_nexus_web_1796659983690.jpg',
  galleryUrls: [],
  featured: false,
  available: true,
  deliveryEstimate: '3–4 Weeks',
  livePreviewUrl: '',
};

export function AdminDashboard({
  user,
  authReady,
  isAdmin,
  checkingAdmin,
  projects,
  usingSamplePreview,
  siteSettings,
  onExitAdmin,
  onNotify,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [signingIn, setSigningIn] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Admin live data
  const [orders, setOrders] = useState<OrderEnquiry[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Project editor drawer/modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [savingProject, setSavingProject] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [galleryUrlDraft, setGalleryUrlDraft] = useState('');

  // Confirm delete state
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'project' | 'order' | 'message';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Site settings form state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  const [valuesText, setValuesText] = useState(siteSettings.values.join('\n'));
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(siteSettings);
    setValuesText(siteSettings.values.join('\n'));
  }, [siteSettings]);

  // Subscribe to PII collections ONLY when authReady & verified Admin
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setOrders([]);
      setMessages([]);
      return;
    }

    setLoadingOrders(true);
    setLoadingMessages(true);

    const unsubOrders = subscribeAdminOrders(
      (data) => {
        setOrders(data);
        setLoadingOrders(false);
      },
      (err) => {
        setLoadingOrders(false);
        console.error('Admin orders error:', err);
      },
    );

    const unsubMessages = subscribeAdminMessages(
      (data) => {
        setMessages(data);
        setLoadingMessages(false);
      },
      (err) => {
        setLoadingMessages(false);
        console.error('Admin messages error:', err);
      },
    );

    return () => {
      unsubOrders();
      unsubMessages();
    };
  }, [authReady, isAdmin]);

  const handleLogin = async () => {
    setSigningIn(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      onNotify(
        'error',
        'Sign-In Cancelled or Failed',
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      const res = await seedSampleCatalog();
      onNotify(
        'success',
        'Firestore Seeded',
        `Saved ${res.projectsCount} sample projects and default studio settings to Cloud Firestore.`,
      );
    } catch (err) {
      onNotify(
        'error',
        'Seed Failed',
        err instanceof Error ? err.message : 'Could not write sample catalog.',
      );
    } finally {
      setSeeding(false);
    }
  };

  const openCreateEditor = () => {
    setForm(EMPTY_FORM);
    setGalleryUrlDraft('');
    setUploadProgress(null);
    setEditorOpen(true);
  };

  const openEditEditor = (proj: Project) => {
    setForm({
      id: proj.isSample ? null : proj.id,
      title: proj.title,
      slug: proj.slug,
      category: proj.category,
      shortDescription: proj.shortDescription,
      description: proj.description,
      technologiesText: proj.technologies.join(', '),
      featuresText: proj.features.join('\n'),
      priceInr: proj.priceInr,
      thumbnailUrl: proj.thumbnailUrl,
      galleryUrls: proj.galleryUrls || [],
      featured: proj.featured,
      available: proj.available,
      deliveryEstimate: proj.deliveryEstimate,
      livePreviewUrl: proj.livePreviewUrl || '',
    });
    setGalleryUrlDraft('');
    setUploadProgress(null);
    setEditorOpen(true);
  };

  const handleThumbnailUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadProgress(5);
    try {
      const targetId = form.id || slugify(form.title || 'new-project');
      const url = await uploadProjectImage(targetId, file, (pct) => setUploadProgress(pct));
      setForm((prev) => ({ ...prev, thumbnailUrl: url }));
      onNotify('success', 'Thumbnail Uploaded', 'Saved to Firebase Storage.');
    } catch (err) {
      onNotify(
        'error',
        'Upload Failed',
        err instanceof Error ? err.message : 'Storage upload failed.',
      );
    } finally {
      setUploadProgress(null);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadProgress(5);
    try {
      const targetId = form.id || slugify(form.title || 'new-project');
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        const url = await uploadProjectImage(targetId, file, (pct) => setUploadProgress(pct));
        uploaded.push(url);
      }
      setForm((prev) => ({
        ...prev,
        galleryUrls: [...prev.galleryUrls, ...uploaded].slice(0, 10),
      }));
      onNotify('success', 'Gallery Images Uploaded', `Added ${uploaded.length} image(s).`);
    } catch (err) {
      onNotify(
        'error',
        'Gallery Upload Failed',
        err instanceof Error ? err.message : 'Storage upload failed.',
      );
    } finally {
      setUploadProgress(null);
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 2) {
      onNotify('error', 'Validation Error', 'Project title must be at least 2 characters.');
      return;
    }
    if (form.shortDescription.trim().length < 10) {
      onNotify('error', 'Validation Error', 'Short description must be at least 10 characters.');
      return;
    }
    if (form.description.trim().length < 20) {
      onNotify('error', 'Validation Error', 'Full description must be at least 20 characters.');
      return;
    }

    setSavingProject(true);
    try {
      const technologies = form.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const features = form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      await saveProject(form.id, {
        title: form.title,
        slug: form.slug || slugify(form.title),
        category: form.category,
        shortDescription: form.shortDescription,
        description: form.description,
        technologies,
        features,
        priceInr: Number(form.priceInr) || 0,
        thumbnailUrl: form.thumbnailUrl,
        galleryUrls: form.galleryUrls,
        featured: form.featured,
        available: form.available,
        deliveryEstimate: form.deliveryEstimate,
        livePreviewUrl: form.livePreviewUrl,
      });

      onNotify(
        'success',
        form.id ? 'Project Updated' : 'Project Published',
        `${form.title} is now live in the YUGNOVA marketplace.`,
      );
      setEditorOpen(false);
    } catch (err) {
      onNotify(
        'error',
        'Save Failed',
        err instanceof Error ? err.message : 'Could not save project.',
      );
    } finally {
      setSavingProject(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'project') {
        await removeProject(deleteTarget.id);
      } else if (deleteTarget.type === 'order') {
        await deleteOrderEnquiry(deleteTarget.id);
      } else {
        await deleteContactMessage(deleteTarget.id);
      }
      onNotify('success', 'Deleted', `${deleteTarget.label} has been removed.`);
      setDeleteTarget(null);
    } catch (err) {
      onNotify(
        'error',
        'Delete Failed',
        err instanceof Error ? err.message : 'Unable to delete item.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleOrderChange = async (
    order: OrderEnquiry,
    status: OrderStatus,
    paymentStatus: PaymentStatus,
    razorpayOrderId?: string,
  ) => {
    try {
      await updateOrderStatus(order.id, {
        status,
        paymentStatus,
        razorpayOrderId: razorpayOrderId ?? order.razorpayOrderId ?? '',
      });
      onNotify('success', 'Order Updated', `Updated ${order.customerName}'s enquiry.`);
    } catch (err) {
      onNotify(
        'error',
        'Update Failed',
        err instanceof Error ? err.message : 'Could not update order.',
      );
    }
  };

  const handleMessageStatus = async (msg: ContactMessage, status: MessageStatus) => {
    try {
      await updateMessageStatus(msg.id, status);
      onNotify('success', 'Status Updated', `Marked message from ${msg.name} as ${status}.`);
    } catch (err) {
      onNotify(
        'error',
        'Update Failed',
        err instanceof Error ? err.message : 'Could not update message.',
      );
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const parsedValues = valuesText
        .split('\n')
        .map((v) => v.trim())
        .filter(Boolean);
      await saveSiteSettings({
        ...settingsDraft,
        values: parsedValues.length > 0 ? parsedValues : ['Engineering Precision'],
      });
      onNotify(
        'success',
        'Site Content Updated',
        'About section, studio statistics, and contact details are live.',
      );
    } catch (err) {
      onNotify(
        'error',
        'Settings Save Failed',
        err instanceof Error ? err.message : 'Could not save site settings.',
      );
    } finally {
      setSavingSettings(false);
    }
  };

  // --- AUTH GATES ---
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-screen bg-[#050508] pt-28 pb-16 flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
          Verifying admin session...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050508] bg-architectural-grid pt-28 pb-16 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#090a12] p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex p-2.5 rounded-xl bg-violet-500/10 text-violet-300">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-white">
              YUGNOVA Admin Console
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Sign in with your verified administrator Google account to manage
              marketplace projects, INR pricing, orders, and site content.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogin}
            disabled={signingIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
            {signingIn ? 'Authenticating...' : 'Continue with Google Admin Account'}
          </button>

          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
          >
            Return to Public Marketplace
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#050508] pt-28 pb-16 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-[#090a12] p-8 space-y-5">
          <div className="flex items-center gap-3 text-rose-400">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="font-display text-xl font-semibold text-white">
              Access Restricted
            </h1>
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Signed in as <span className="font-mono text-white">{user.email}</span>, which
            does not hold YUGNOVA administrator privileges. Only authorized studio
            administrators ({BOOTSTRAPPED_ADMIN_EMAIL}) can access this console.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="flex-1 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-white transition-colors"
            >
              Switch Account
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="flex-1 py-2.5 px-4 rounded-xl border border-white/10 hover:bg-white/5 text-sm font-medium text-zinc-300 transition-colors"
            >
              Back to Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- VERIFIED ADMIN WORKSPACE ---
  const unreadMessagesCount = messages.filter((m) => m.status === 'unread').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending_enquiry').length;

  return (
    <div className="min-h-screen bg-[#050508] pt-16 flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#07080e] p-4 sm:p-6 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div>
            <p className="text-xs font-medium text-violet-400">Admin Console</p>
            <p className="text-xs font-mono text-zinc-400 mt-1 truncate">{user.email}</p>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'projects'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <FolderKanban className="w-4 h-4" />
                Projects
              </span>
              <span className="font-mono text-xs tabular-nums opacity-80">
                {usingSamplePreview ? 0 : projects.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'orders'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <ShoppingCart className="w-4 h-4" />
                Orders &amp; Enquiries
              </span>
              <span className="font-mono text-xs tabular-nums opacity-80">
                {pendingOrdersCount > 0 ? pendingOrdersCount : orders.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'messages'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Mail className="w-4 h-4" />
                Messages
              </span>
              <span className="font-mono text-xs tabular-nums opacity-80">
                {unreadMessagesCount > 0 ? unreadMessagesCount : messages.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'settings'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Settings className="w-4 h-4" />
                About &amp; Contact
              </span>
            </button>
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 flex lg:flex-col gap-2">
          <button
            type="button"
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-zinc-200 transition-colors"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
            Seed Sample Catalog
          </button>

          <button
            type="button"
            onClick={() => signOutAdmin()}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-white/10 hover:bg-rose-500/10 hover:border-rose-500/30 text-xs font-medium text-zinc-400 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-6xl w-full space-y-8">
        {/* PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-500">Admin / Marketplace Projects</p>
                <h1 className="font-display text-2xl font-semibold text-white mt-1">
                  Manage Projects &amp; Pricing
                </h1>
              </div>

              <button
                type="button"
                onClick={openCreateEditor}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add New Project
              </button>
            </div>

            {usingSamplePreview && (
              <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-zinc-200">
                  Your Firestore <span className="font-mono">/projects</span> collection is currently empty. Seed the 6 studio sample projects to persist them in Firestore and enable live Buy Now enquiries.
                </p>
                <button
                  type="button"
                  onClick={handleSeedDatabase}
                  disabled={seeding}
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium whitespace-nowrap shrink-0"
                >
                  {seeding ? 'Seeding...' : 'Seed 6 Sample Projects'}
                </button>
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-[#090a12] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-zinc-400">
                      <th className="py-3.5 px-4 font-medium">Project</th>
                      <th className="py-3.5 px-4 font-medium">Category</th>
                      <th className="py-3.5 px-4 font-medium text-right">Price (INR)</th>
                      <th className="py-3.5 px-4 font-medium">Visibility</th>
                      <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm">
                    {projects.map((proj) => (
                      <tr key={proj.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-9 rounded-md overflow-hidden border border-white/10 shrink-0 bg-[#0e101c]">
                              <ResilientImage
                                src={proj.thumbnailUrl}
                                alt={proj.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-white truncate max-w-[220px]">
                                {proj.title}
                              </p>
                              <p className="text-xs text-zinc-500 truncate max-w-[220px]">
                                {proj.deliveryEstimate}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-zinc-300 whitespace-nowrap">
                          {proj.category}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-white tabular-nums whitespace-nowrap">
                          {formatINR(proj.priceInr)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                          <span className={proj.available ? 'text-emerald-400' : 'text-amber-400'}>
                            {proj.available ? 'Available' : 'Waitlist'}
                          </span>
                          {proj.featured && (
                            <span className="text-violet-300 ml-2">· Featured</span>
                          )}
                          {proj.isSample && (
                            <span className="text-zinc-500 ml-2">· Sample</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditEditor(proj)}
                              aria-label={`Edit ${proj.title}`}
                              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {!proj.isSample && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: 'project',
                                    id: proj.id,
                                    label: proj.title,
                                  })
                                }
                                aria-label={`Delete ${proj.title}`}
                                className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS & ENQUIRIES TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs text-zinc-500">Admin / Purchase Enquiries</p>
              <h1 className="font-display text-2xl font-semibold text-white mt-1">
                Orders &amp; Purchase Enquiries
              </h1>
            </div>

            {loadingOrders ? (
              <div className="py-12 flex items-center gap-3 text-sm text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#090a12] p-10 text-center text-sm text-zinc-400">
                No purchase enquiries recorded yet. Submissions from the Buy Now modal will appear here in real time.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-white/10 bg-[#090a12] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="font-mono text-violet-300">{ord.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDateShort(ord.createdAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ord.projectCategory}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {ord.projectTitle} — {ord.customerName}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          {ord.customerEmail} · {ord.customerPhone}
                          {ord.companyName ? ` · ${ord.companyName}` : ''}
                        </p>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <p className="font-mono text-lg font-semibold text-white tabular-nums">
                          {formatINR(ord.quotedPriceInr)}
                        </p>
                        <p className="text-xs text-zinc-400">
                          Provider: <span className="font-mono">{ord.paymentProvider}</span>
                        </p>
                      </div>
                    </div>

                    {ord.notes && (
                      <p className="text-sm text-zinc-300 bg-white/[0.02] border border-white/5 rounded-lg p-3">
                        {ord.notes}
                      </p>
                    )}

                    <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="text-xs text-zinc-400 flex items-center gap-2">
                          Order Status
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleOrderChange(
                                ord,
                                e.target.value as OrderStatus,
                                ord.paymentStatus,
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-xs text-white"
                          >
                            <option value="pending_enquiry">Pending Enquiry</option>
                            <option value="contacted">Contacted</option>
                            <option value="payment_link_sent">Payment Link Sent</option>
                            <option value="paid">Paid</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </label>

                        <label className="text-xs text-zinc-400 flex items-center gap-2">
                          Payment
                          <select
                            value={ord.paymentStatus}
                            onChange={(e) =>
                              handleOrderChange(
                                ord,
                                ord.status,
                                e.target.value as PaymentStatus,
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-xs text-white"
                          >
                            <option value="enquiry_only">Enquiry Only</option>
                            <option value="awaiting_payment">Awaiting Payment</option>
                            <option value="razorpay_pending">Razorpay Pending</option>
                            <option value="paid">Paid</option>
                          </select>
                        </label>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            type: 'order',
                            id: ord.id,
                            label: `Enquiry ${ord.id}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-rose-300 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CONTACT MESSAGES TAB */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs text-zinc-500">Admin / Studio Inbox</p>
              <h1 className="font-display text-2xl font-semibold text-white mt-1">
                Contact Messages
              </h1>
            </div>

            {loadingMessages ? (
              <div className="py-12 flex items-center gap-3 text-sm text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#090a12] p-10 text-center text-sm text-zinc-400">
                No contact messages yet. Submissions from the Contact form appear here automatically.
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-2xl border border-white/10 bg-[#090a12] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="text-violet-300 font-medium">{msg.projectType}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{msg.budget}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDateShort(msg.createdAt)}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-white mt-1">
                          {msg.name}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          {msg.email} · {msg.phone}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={msg.status}
                          onChange={(e) =>
                            handleMessageStatus(msg, e.target.value as MessageStatus)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-xs text-white"
                        >
                          <option value="unread">Unread</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: 'message',
                              id: msg.id,
                              label: `Message from ${msg.name}`,
                            })
                          }
                          aria-label={`Delete message from ${msg.name}`}
                          className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-200 leading-relaxed bg-white/[0.02] border border-white/5 rounded-lg p-3.5">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ABOUT & CONTACT SETTINGS TAB */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-500">Admin / Studio Configuration</p>
                <h1 className="font-display text-2xl font-semibold text-white mt-1">
                  Update About &amp; Contact Content
                </h1>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                {savingSettings ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save Changes
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#090a12] p-6 space-y-5">
              <h2 className="font-display text-base font-semibold text-white">
                About Section Copy &amp; Metrics
              </h2>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  About Headline
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.aboutTitle}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, aboutTitle: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Studio Overview
                </label>
                <textarea
                  rows={3}
                  required
                  value={settingsDraft.aboutDescription}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({
                      ...prev,
                      aboutDescription: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Mission
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={settingsDraft.mission}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, mission: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Vision
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={settingsDraft.vision}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, vision: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Core Values (One per line)
                </label>
                <textarea
                  rows={4}
                  value={valuesText}
                  onChange={(e) => setValuesText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Projects Shipped
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={settingsDraft.statProjectsDelivered}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        statProjectsDelivered: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Countries Served
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={settingsDraft.statCountriesServed}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        statCountriesServed: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Retention (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={settingsDraft.statClientRetention}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        statClientRetention: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Avg. Delivery (Wks)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={settingsDraft.statAvgDeliveryWeeks}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        statAvgDeliveryWeeks: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm font-mono text-white"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#090a12] p-6 space-y-5">
              <h2 className="font-display text-base font-semibold text-white">
                Contact &amp; Social Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Public Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settingsDraft.contactEmail}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, contactEmail: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Display Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.contactPhone}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, contactPhone: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    WhatsApp Number (with country code)
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Location Identity Label
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.locationLabel}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, locationLabel: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.socialGithub}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, socialGithub: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.socialLinkedin}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, socialLinkedin: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.socialInstagram}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        socialInstagram: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    X / Twitter URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.socialX}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, socialX: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white"
                  />
                </div>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* PROJECT ADD / EDIT MODAL */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div className="w-full max-w-3xl rounded-2xl border border-white/15 bg-[#090a12] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
              <h2 className="font-display text-lg font-semibold text-white">
                {form.id ? 'Edit Project' : 'Publish New Marketplace Project'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                        slug: prev.id ? prev.slug : slugify(e.target.value),
                      }))
                    }
                    placeholder="Astra FinTech Suite"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ProjectCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Price in INR (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100000000}
                    value={form.priceInr}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, priceInr: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm font-mono text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Delivery Estimate *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.deliveryEstimate}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, deliveryEstimate: e.target.value }))
                    }
                    placeholder="3–4 Weeks"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Live Preview URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.livePreviewUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, livePreviewUrl: e.target.value }))
                    }
                    placeholder="https://demo.yugnova.studio"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Short Card Summary (min 10 chars) *
                </label>
                <input
                  type="text"
                  required
                  minLength={10}
                  maxLength={280}
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                  }
                  placeholder="Concise two-line overview for marketplace cards..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Full Project Description (min 20 chars) *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={20}
                  maxLength={4000}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Technology Stack (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.technologiesText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, technologiesText: e.target.value }))
                    }
                    placeholder="React, TypeScript, Firebase, Tailwind"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Key Features (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.featuresText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, featuresText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0f1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Thumbnail Upload & URL */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="text-xs font-medium text-zinc-200">
                    Thumbnail Image (Upload to Firebase Storage or Paste URL) *
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Thumbnail
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleThumbnailUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                {uploadProgress !== null && (
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-violet-500 transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={form.thumbnailUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, thumbnailUrl: e.target.value }))
                  }
                  placeholder="https://... or /src/assets/images/..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0d0f1a] border border-white/10 text-xs font-mono text-zinc-200"
                />
              </div>

              {/* Gallery Upload & URLs */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="text-xs font-medium text-zinc-200">
                    Gallery Images ({form.galleryUrls.length}/10)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Gallery Files
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleGalleryUpload(e.target.files)}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={galleryUrlDraft}
                    onChange={(e) => setGalleryUrlDraft(e.target.value)}
                    placeholder="Add gallery image URL..."
                    className="flex-1 px-3 py-2 rounded-lg bg-[#0d0f1a] border border-white/10 text-xs font-mono text-zinc-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!galleryUrlDraft.trim()) return;
                      setForm((prev) => ({
                        ...prev,
                        galleryUrls: [...prev.galleryUrls, galleryUrlDraft.trim()].slice(0, 10),
                      }));
                      setGalleryUrlDraft('');
                    }}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white"
                  >
                    Add URL
                  </button>
                </div>

                {form.galleryUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.galleryUrls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative w-20 h-14 rounded-lg overflow-hidden border border-white/15 group"
                      >
                        <ResilientImage src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              galleryUrls: prev.galleryUrls.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove gallery image"
                          className="absolute top-1 right-1 p-0.5 rounded bg-black/75 text-white hover:bg-rose-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                    className="rounded border-white/20 bg-[#0d0f1a] text-violet-600 focus:ring-violet-500"
                  />
                  <Star className="w-4 h-4 text-violet-400" />
                  Mark as Featured
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, available: e.target.checked }))
                    }
                    className="rounded border-white/20 bg-[#0d0f1a] text-violet-600 focus:ring-violet-500"
                  />
                  Available for Immediate Purchase
                </label>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-white/10 text-sm text-zinc-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-medium"
                >
                  {savingProject && <Loader2 className="w-4 h-4 animate-spin" />}
                  {form.id ? 'Save Project Updates' : 'Publish Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl border border-white/15 bg-[#090a12] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-white">
              Confirm Permanent Deletion
            </h2>
            <p className="text-sm text-zinc-300">
              Are you sure you want to delete{' '}
              <strong className="text-white">{deleteTarget.label}</strong>? This action
              cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-white/10 text-sm text-zinc-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-sm font-medium"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
