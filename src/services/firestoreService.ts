import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import { DEFAULT_SITE_SETTINGS, SAMPLE_PROJECTS } from '../data/seedData';
import {
  LIMITS,
  type ContactMessage,
  type MessageStatus,
  type OrderEnquiry,
  type OrderStatus,
  type PaymentStatus,
  type Project,
  type SiteSettings,
} from '../types';
import { generateSafeId, slugify } from '../utils/format';

// --- PUBLIC READS ---

export function subscribeProjects(
  onData: (projects: Project[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const q = query(collection(db, 'projects'), orderBy('updatedAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Project[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Project, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Projects snapshot error:', error);
    },
  );
}

export function subscribeSiteSettings(
  onData: (settings: SiteSettings | null) => void,
): () => void {
  const settingsRef = doc(db, 'siteSettings', 'main');
  return onSnapshot(
    settingsRef,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as SiteSettings);
      } else {
        onData(null);
      }
    },
    (error) => {
      console.error('SiteSettings snapshot error:', error);
    },
  );
}

export async function fetchProjectsOnce(): Promise<Project[]> {
  try {
    const q = query(collection(db, 'projects'), orderBy('updatedAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Project, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  }
}

// --- PUBLIC WRITES (ENQUIRIES & CONTACT) ---

export interface CreateOrderInput {
  projectId: string;
  projectTitle: string;
  projectCategory: string;
  quotedPriceInr: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  notes: string;
}

export async function createPurchaseEnquiry(input: CreateOrderInput): Promise<string> {
  const orderId = generateSafeId('ord');
  const projectRef = doc(db, 'projects', input.projectId);
  const projectSnap = await getDoc(projectRef);
  if (!projectSnap.exists()) {
    throw new Error(
      'This sample listing has not been published to the live database yet. Sign in to Admin Console and click "Seed Sample Catalog" or create a live project first.',
    );
  }

  const payload = {
    projectId: input.projectId.trim().slice(0, 128),
    projectTitle: input.projectTitle.trim().slice(0, LIMITS.PROJECT_TITLE_MAX),
    projectCategory: input.projectCategory.trim().slice(0, 60),
    quotedPriceInr: Math.max(0, Math.min(LIMITS.MAX_PRICE_INR, Number(input.quotedPriceInr) || 0)),
    customerName: input.customerName.trim().slice(0, LIMITS.NAME_MAX),
    customerEmail: input.customerEmail.trim().slice(0, LIMITS.EMAIL_MAX),
    customerPhone: input.customerPhone.trim().slice(0, LIMITS.PHONE_MAX),
    companyName: input.companyName.trim().slice(0, 120),
    notes: input.notes.trim().slice(0, LIMITS.NOTES_MAX),
    status: 'pending_enquiry' as const,
    paymentStatus: 'enquiry_only' as const,
    paymentProvider: 'razorpay_ready' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export interface CreateContactMessageInput {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  message: string;
}

export async function createContactMessage(input: CreateContactMessageInput): Promise<string> {
  const messageId = generateSafeId('msg');
  const payload = {
    name: input.name.trim().slice(0, LIMITS.NAME_MAX),
    email: input.email.trim().slice(0, LIMITS.EMAIL_MAX),
    phone: input.phone.trim().slice(0, LIMITS.PHONE_MAX),
    projectType: input.projectType.trim().slice(0, 80),
    budget: input.budget.trim().slice(0, 80),
    message: input.message.trim().slice(0, LIMITS.MESSAGE_MAX),
    status: 'unread' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'messages', messageId), payload);
    return messageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `messages/${messageId}`);
  }
}

// --- ADMIN OPERATIONS ---

export async function seedSampleCatalog(): Promise<{ projectsCount: number }> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');

  const batch = writeBatch(db);

  for (const item of SAMPLE_PROJECTS) {
    const projectRef = doc(db, 'projects', item.id);
    batch.set(projectRef, {
      title: item.title.slice(0, LIMITS.PROJECT_TITLE_MAX),
      slug: slugify(item.slug || item.title).slice(0, 140),
      shortDescription: item.shortDescription.slice(0, LIMITS.PROJECT_SHORT_DESC_MAX),
      description: item.description.slice(0, LIMITS.PROJECT_DESC_MAX),
      category: item.category,
      technologies: item.technologies.slice(0, LIMITS.MAX_TECH_STACK),
      features: item.features.slice(0, LIMITS.MAX_FEATURES),
      priceInr: item.priceInr,
      thumbnailUrl: item.thumbnailUrl,
      galleryUrls: item.galleryUrls.slice(0, LIMITS.MAX_GALLERY),
      featured: item.featured,
      available: item.available,
      deliveryEstimate: item.deliveryEstimate.slice(0, 80),
      livePreviewUrl: item.livePreviewUrl || '',
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const settingsRef = doc(db, 'siteSettings', 'main');
  batch.set(settingsRef, {
    ...DEFAULT_SITE_SETTINGS,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { projectsCount: SAMPLE_PROJECTS.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'projects/seed');
  }
}

export type SaveProjectInput = Omit<Project, 'id' | 'createdBy' | 'createdAt' | 'updatedAt' | 'isSample'>;

export async function saveProject(
  projectId: string | null,
  input: SaveProjectInput,
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');

  const id = projectId && /^[a-zA-Z0-9_-]+$/.test(projectId)
    ? projectId
    : generateSafeId('proj');

  const sanitizedTech = input.technologies
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, LIMITS.MAX_TECH_STACK);
  const sanitizedFeatures = input.features
    .map((f) => f.trim())
    .filter(Boolean)
    .slice(0, LIMITS.MAX_FEATURES);
  const sanitizedGallery = input.galleryUrls
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, LIMITS.MAX_GALLERY);

  if (sanitizedTech.length === 0) sanitizedTech.push('TypeScript');
  if (sanitizedFeatures.length === 0) sanitizedFeatures.push('Production-ready architecture');

  const basePayload = {
    title: input.title.trim().slice(0, LIMITS.PROJECT_TITLE_MAX),
    slug: slugify(input.slug || input.title).slice(0, 140),
    shortDescription: input.shortDescription.trim().slice(0, LIMITS.PROJECT_SHORT_DESC_MAX),
    description: input.description.trim().slice(0, LIMITS.PROJECT_DESC_MAX),
    category: input.category,
    technologies: sanitizedTech,
    features: sanitizedFeatures,
    priceInr: Math.max(0, Math.min(LIMITS.MAX_PRICE_INR, Math.round(Number(input.priceInr) || 0))),
    thumbnailUrl: input.thumbnailUrl.trim().slice(0, 2000),
    galleryUrls: sanitizedGallery,
    featured: Boolean(input.featured),
    available: Boolean(input.available),
    deliveryEstimate: (input.deliveryEstimate.trim() || '3–4 Weeks').slice(0, 80),
    livePreviewUrl: (input.livePreviewUrl || '').trim().slice(0, 500),
    updatedAt: serverTimestamp(),
  };

  try {
    if (projectId) {
      await updateDoc(doc(db, 'projects', id), basePayload);
    } else {
      await setDoc(doc(db, 'projects', id), {
        ...basePayload,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      projectId ? OperationType.UPDATE : OperationType.CREATE,
      `projects/${id}`,
    );
  }
}

export async function removeProject(projectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}`);
  }
}

export async function uploadProjectImage(
  projectId: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPG, WebP, SVG) are supported.');
  }
  if (file.size > 9.5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 9.5 MB.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const safeProjectId = projectId.replace(/[^a-zA-Z0-9_-]/g, '') || 'drafts';
  const storageRef = ref(storage, `projects/${safeProjectId}/${Date.now()}_${safeName}`);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });
    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (error) => {
        reject(
          new Error(
            error.message ||
              'Firebase Storage upload failed. Verify storage rules or paste an HTTPS image URL.',
          ),
        );
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      },
    );
  });
}

export function subscribeAdminOrders(
  onData: (orders: OrderEnquiry[]) => void,
  onError: (err: unknown) => void,
): () => void {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderEnquiry, 'id'>),
        })),
      );
    },
    (error) => {
      onError(error);
    },
  );
}

export async function updateOrderStatus(
  orderId: string,
  updates: {
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    razorpayOrderId?: string;
    notes?: string;
  },
): Promise<void> {
  const payload: Record<string, unknown> = {
    status: updates.status,
    paymentStatus: updates.paymentStatus,
    updatedAt: serverTimestamp(),
  };
  if (updates.razorpayOrderId !== undefined) {
    payload.razorpayOrderId = updates.razorpayOrderId.trim().slice(0, 120);
  }
  if (updates.notes !== undefined) {
    payload.notes = updates.notes.trim().slice(0, LIMITS.NOTES_MAX);
  }

  try {
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function deleteOrderEnquiry(orderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
  }
}

export function subscribeAdminMessages(
  onData: (messages: ContactMessage[]) => void,
  onError: (err: unknown) => void,
): () => void {
  const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ContactMessage, 'id'>),
        })),
      );
    },
    (error) => {
      onError(error);
    },
  );
}

export async function updateMessageStatus(messageId: string, status: MessageStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'messages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `messages/${messageId}`);
  }
}

export async function deleteContactMessage(messageId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `messages/${messageId}`);
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');

  const payload = {
    aboutTitle: settings.aboutTitle.trim().slice(0, 150),
    aboutDescription: settings.aboutDescription.trim().slice(0, 2000),
    mission: settings.mission.trim().slice(0, 1000),
    vision: settings.vision.trim().slice(0, 1000),
    values: settings.values.map((v) => v.trim()).filter(Boolean).slice(0, 8),
    statProjectsDelivered: Math.max(0, Number(settings.statProjectsDelivered) || 0),
    statCountriesServed: Math.max(0, Number(settings.statCountriesServed) || 0),
    statClientRetention: Math.max(0, Math.min(100, Number(settings.statClientRetention) || 0)),
    statAvgDeliveryWeeks: Math.max(0, Number(settings.statAvgDeliveryWeeks) || 0),
    contactEmail: settings.contactEmail.trim().slice(0, 160),
    contactPhone: settings.contactPhone.trim().slice(0, 40),
    whatsappNumber: settings.whatsappNumber.trim().slice(0, 30),
    locationLabel: settings.locationLabel.trim().slice(0, 120),
    socialGithub: settings.socialGithub.trim().slice(0, 300),
    socialLinkedin: settings.socialLinkedin.trim().slice(0, 300),
    socialInstagram: settings.socialInstagram.trim().slice(0, 300),
    socialX: settings.socialX.trim().slice(0, 300),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  if (payload.values.length === 0) {
    payload.values = ['Engineering Precision & Clean Code'];
  }

  try {
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}
