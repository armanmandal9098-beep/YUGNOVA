import type { Timestamp } from 'firebase/firestore';

export type ProjectCategory =
  | 'Websites'
  | 'Web Applications'
  | 'Android Applications'
  | 'iOS Applications'
  | 'UI/UX Design';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Websites',
  'Web Applications',
  'Android Applications',
  'iOS Applications',
  'UI/UX Design',
];

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: ProjectCategory;
  technologies: string[];
  features: string[];
  priceInr: number;
  thumbnailUrl: string;
  galleryUrls: string[];
  featured: boolean;
  available: boolean;
  deliveryEstimate: string;
  livePreviewUrl?: string;
  createdBy: string;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
  isSample?: boolean;
}

export type OrderStatus =
  | 'pending_enquiry'
  | 'contacted'
  | 'payment_link_sent'
  | 'paid'
  | 'completed'
  | 'cancelled';

export type PaymentStatus =
  | 'enquiry_only'
  | 'awaiting_payment'
  | 'razorpay_pending'
  | 'paid';

export interface OrderEnquiry {
  id: string;
  projectId: string;
  projectTitle: string;
  projectCategory: string;
  quotedPriceInr: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  notes: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: 'razorpay_ready' | 'razorpay';
  razorpayOrderId?: string;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

export type MessageStatus = 'unread' | 'read' | 'replied';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  message: string;
  status: MessageStatus;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

export interface SiteSettings {
  aboutTitle: string;
  aboutDescription: string;
  mission: string;
  vision: string;
  values: string[];
  statProjectsDelivered: number;
  statCountriesServed: number;
  statClientRetention: number;
  statAvgDeliveryWeeks: number;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  locationLabel: string;
  socialGithub: string;
  socialLinkedin: string;
  socialInstagram: string;
  socialX: string;
  updatedBy?: string;
  updatedAt?: Timestamp | Date | string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

// Validation limits synchronized with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  PROJECT_TITLE_MIN: 2,
  PROJECT_TITLE_MAX: 120,
  PROJECT_SHORT_DESC_MIN: 10,
  PROJECT_SHORT_DESC_MAX: 280,
  PROJECT_DESC_MIN: 20,
  PROJECT_DESC_MAX: 4000,
  MAX_TECH_STACK: 15,
  MAX_FEATURES: 20,
  MAX_GALLERY: 10,
  MAX_PRICE_INR: 100000000,
  NAME_MIN: 2,
  NAME_MAX: 120,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  PHONE_MIN: 5,
  PHONE_MAX: 30,
  MESSAGE_MIN: 5,
  MESSAGE_MAX: 3000,
  NOTES_MAX: 2000,
} as const;
