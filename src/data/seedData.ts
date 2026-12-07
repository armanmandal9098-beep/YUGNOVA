import type { Project, SiteSettings } from '../types';

export const ABOUT_STUDIO_IMAGE =
  '/src/assets/images/about_studio_showcase_1796659983927.jpg';

export const SAMPLE_PROJECTS: Omit<Project, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'nexus-enterprise-web',
    title: 'Nexus Cloud Platform',
    slug: 'nexus-cloud-platform',
    shortDescription:
      'High-conversion enterprise SaaS marketing architecture and interactive product showcase with sub-second edge performance.',
    description:
      'Engineered for high-growth B2B technology companies, Nexus Cloud Platform combines an editorial marketing site with interactive product sandboxes, dynamic pricing calculators, and global CDN optimization. Built with strict Core Web Vitals targets and modular CMS-ready blocks.',
    category: 'Websites',
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Three.js'],
    features: [
      'Modular multi-page marketing architecture with SEO schema',
      'Interactive 3D hero showcase with reduced-motion support',
      'Built-in lead capture pipeline and analytics hooks',
      '99+ Lighthouse performance and accessibility score',
    ],
    priceInr: 55000,
    thumbnailUrl: '/src/assets/images/project_nexus_web_1796659983690.jpg',
    galleryUrls: [
      '/src/assets/images/project_nexus_web_1796659983690.jpg',
      '/src/assets/images/project_lumina_uiux_1796659984654.jpg',
    ],
    featured: true,
    available: true,
    deliveryEstimate: '3–4 Weeks',
    livePreviewUrl: '',
    createdBy: 'yugnova_studio',
    isSample: true,
  },
  {
    id: 'pulse-treasury-webapp',
    title: 'Pulse Treasury Analytics',
    slug: 'pulse-treasury-analytics',
    shortDescription:
      'Real-time multi-currency treasury dashboard and automated cashflow intelligence web application for modern finance teams.',
    description:
      'Pulse Treasury Analytics is a production-grade financial web application featuring role-based access control, interactive time-series visualizations, automated ledger exports, and instant multi-entity reconciliation built for scale.',
    category: 'Web Applications',
    technologies: ['React', 'TypeScript', 'Node.js', 'Firebase', 'Tailwind CSS'],
    features: [
      'Role-based workspace permissions and audit trail',
      'Real-time portfolio and cashflow analytics views',
      'CSV/PDF financial reporting and GST-ready exports',
      'Responsive desktop and tablet command interface',
    ],
    priceInr: 120000,
    thumbnailUrl: '/src/assets/images/project_pulse_webapp_1796659983558.jpg',
    galleryUrls: [
      '/src/assets/images/project_pulse_webapp_1796659983558.jpg',
      '/src/assets/images/project_nexus_web_1796659983690.jpg',
    ],
    featured: true,
    available: true,
    deliveryEstimate: '5–6 Weeks',
    livePreviewUrl: '',
    createdBy: 'yugnova_studio',
    isSample: true,
  },
  {
    id: 'kinetix-fleet-android',
    title: 'Kinetix Fleet Android',
    slug: 'kinetix-fleet-android',
    shortDescription:
      'Native Kotlin logistics and live fleet dispatch Android application with offline-first sync and route telemetry.',
    description:
      'Designed for enterprise logistics and last-mile delivery networks across India and global corridors, Kinetix Fleet Android delivers real-time GPS tracking, driver proof-of-delivery capture, and resilient offline queueing.',
    category: 'Android Applications',
    technologies: ['Kotlin', 'Jetpack Compose', 'Google Maps SDK', 'Firebase', 'Room DB'],
    features: [
      'Live fleet map tracking with geofenced arrival alerts',
      'Offline-first SQLite/Room sync for low-connectivity routes',
      'Digital signature and camera proof-of-delivery flow',
      'Play Store release pipeline and crash monitoring setup',
    ],
    priceInr: 155000,
    thumbnailUrl: '/src/assets/images/project_kinetix_android_1796659983573.jpg',
    galleryUrls: [
      '/src/assets/images/project_kinetix_android_1796659983573.jpg',
    ],
    featured: true,
    available: true,
    deliveryEstimate: '6–8 Weeks',
    livePreviewUrl: '',
    createdBy: 'yugnova_studio',
    isSample: true,
  },
  {
    id: 'aurum-wealth-ios',
    title: 'Aurum Wealth iOS',
    slug: 'aurum-wealth-ios',
    shortDescription:
      'SwiftUI private wealth and portfolio companion iOS application with biometric security and haptic micro-interactions.',
    description:
      'Aurum Wealth iOS pairs Apple-native SwiftUI fluidity with institutional-grade portfolio tracking. Includes Face ID authentication, interactive asset allocation breakdowns, and instant advisor messaging.',
    category: 'iOS Applications',
    technologies: ['Swift', 'SwiftUI', 'Combine', 'Face ID', 'Cloud Firestore'],
    features: [
      'Native SwiftUI interface adhering to Apple Human Interface Guidelines',
      'Biometric Face ID / Touch ID vault locking',
      'Real-time net worth and holdings performance charts',
      'TestFlight beta distribution and App Store submission support',
    ],
    priceInr: 165000,
    thumbnailUrl: '/src/assets/images/project_aether_ios_1796659984781.jpg',
    galleryUrls: [
      '/src/assets/images/project_aether_ios_1796659984781.jpg',
    ],
    featured: true,
    available: true,
    deliveryEstimate: '6–8 Weeks',
    livePreviewUrl: '',
    createdBy: 'yugnova_studio',
    isSample: true,
  },
  {
    id: 'lumina-design-system',
    title: 'Lumina Spatial UI System',
    slug: 'lumina-spatial-ui-system',
    shortDescription:
      'Complete Figma and React token architecture with 120+ dark-mode components, motion specs, and accessibility rules.',
    description:
      'Lumina Spatial UI System equips product teams with an end-to-end design language crafted for developer tools, fintech dashboards, and AI workspaces. Delivered as synchronized Figma variables and production TypeScript primitives.',
    category: 'UI/UX Design',
    technologies: ['Figma', 'Design Tokens', 'Tailwind CSS', 'React', 'WCAG AA'],
    features: [
      '120+ auto-layout Figma components with dark & light token modes',
      'Typography scale, elevation system, and motion timing curves',
      'Interactive Figma prototype flows for core user journeys',
      'Developer handoff documentation and Tailwind preset export',
    ],
    priceInr: 55000,
    thumbnailUrl: '/src/assets/images/project_lumina_uiux_1796659984654.jpg',
    galleryUrls: [
      '/src/assets/images/project_lumina_uiux_1796659984654.jpg',
      '/src/assets/images/project_nexus_web_1796659983690.jpg',
    ],
    featured: false,
    available: true,
    deliveryEstimate: '2–3 Weeks',
    livePreviewUrl: '',
    createdBy: 'yugnova_studio',
    isSample: true,
  },
  {
    id: 'veloce-commerce-storefront',
    title: 'Veloce D2C Storefront',
    slug: 'veloce-d2c-storefront',
    shortDescription:
      'Headless D2C commerce storefront engineered for Indian & international brands with Razorpay-ready checkout.',
    description:
      'Veloce D2C Storefront delivers sub-second catalog browsing, dynamic variant selection, GST-compliant invoicing hooks, and an architecture built for seamless Razorpay, UPI, and international card integration.',
    category: 'Websites',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Firestore', 'Razorpay Ready'],
    features: [
      'High-speed product catalog with instant filtering and search',
      'Slide-over cart and Razorpay-ready order enquiry architecture',
      'Mobile-first checkout ergonomics optimized for UPI & cards',
      'Admin inventory, pricing, and order management panel',
    ],
    priceInr: 95000,
    thumbnailUrl: '/veloce-preview.svg',
    galleryUrls: ['/veloce-preview.svg'],
    featured: false,
    available: true,
    deliveryEstimate: '4–5 Weeks',
    livePreviewUrl: '',
    createdBy: 'yugnova_studio',
    isSample: true,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  aboutTitle: 'Engineering Tomorrow, Today.',
  aboutDescription:
    'YUGNOVA is an India-based digital innovation studio and product marketplace building flagship websites, scalable web applications, Android apps, and iOS experiences for ambitious founders and global enterprises.',
  mission:
    'To fuse architectural visual craft with resilient software engineering, enabling organizations everywhere to launch category-defining digital products from India to the world.',
  vision:
    'A global technology landscape where precision design systems, real-time 3D web interfaces, and native mobile platforms set the standard for everyday digital craft.',
  values: [
    'Engineering Precision & Clean Code',
    'Human-Centered Spatial Craft',
    'Transparent Delivery & Speed',
    'Built in India for Global Scale',
  ],
  statProjectsDelivered: 64,
  statCountriesServed: 14,
  statClientRetention: 96,
  statAvgDeliveryWeeks: 4,
  contactEmail: 'websmithxyz@outlook.com',
  contactPhone: '+91 9775421317',
  whatsappNumber: '+919775421317',
  locationLabel: 'INDIA · BUILDING FOR THE WORLD',
  socialInstagram: 'https://www.instagram.com/arman_mandal90?dmpr=eTZzYTdnd2dkNGZ2&utm_source=qr',
};

export interface StudioService {
  number: string;
  title: string;
  summary: string;
  deliverables: string;
  startingInr: number;
}

export const STUDIO_SERVICES: StudioService[] = [
  {
    number: '01',
    title: 'Website Development',
    summary:
      'Editorial brand sites, product launch pages, and interactive 3D web experiences engineered for speed and conversion.',
    deliverables: 'Custom Architecture · Technical SEO · CMS Ready',
    startingInr: 25000,
  },
  {
    number: '02',
    title: 'E-commerce Development',
    summary:
      'High-throughput D2C storefronts and B2B ordering portals with inventory controls and Razorpay-ready checkout.',
    deliverables: 'Catalog Engine · Cart & Orders · Payment Readiness',
    startingInr: 45000,
  },
  {
    number: '03',
    title: 'Android App Development',
    summary:
      'Native Kotlin & Jetpack Compose applications designed for smooth 120Hz performance and Play Store compliance.',
    deliverables: 'Kotlin / Compose · Offline Sync · Play Store Launch',
    startingInr: 60000,
  },
  {
    number: '04',
    title: 'iOS App Development',
    summary:
      'Refined Swift & SwiftUI mobile applications with native Apple ergonomics, biometric security, and fluid motion.',
    deliverables: 'SwiftUI · TestFlight Beta · App Store Delivery',
    startingInr: 80000,
  },
  {
    number: '05',
    title: 'Custom Web Applications',
    summary:
      'Full-stack SaaS platforms, internal dashboards, and real-time collaborative tools backed by secure cloud databases.',
    deliverables: 'React / TypeScript · Auth & RBAC · Cloud Database',
    startingInr: 110000,
  },
  {
    number: '06',
    title: 'UI/UX Design',
    summary:
      'End-to-end product research, interactive prototypes, and scalable design systems crafted for modern engineering teams.',
    deliverables: 'Figma Systems · Design Tokens · Interactive Flows',
    startingInr: 18000,
  },
  {
    number: '07',
    title: 'Maintenance & Support',
    summary:
      'Ongoing performance audits, security rule hardening, feature iterations, and uptime monitoring for live products.',
    deliverables: 'SLA Monitoring · Security Audits · Priority Updates',
    startingInr: 15000,
  },
];
