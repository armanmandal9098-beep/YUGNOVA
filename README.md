# YUGNOVA — Digital Innovation Studio & Marketplace

**Tagline:** Innovating Beyond Tomorrow.  
**Identity:** INDIA · BUILDING FOR THE WORLD

YUGNOVA is a full-stack digital product marketplace and agency showcase built with **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Three.js**, and **Firebase** (Authentication, Cloud Firestore, and Firebase Storage).

---

## Local Development (VS Code on macOS / Linux / Windows)

1. **Prerequisites**
   - Node.js 20+ (`brew install node` on macOS)
   - npm 10+

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment & Firebase Configuration**
   - The app reads `firebase-applet-config.json` automatically (provisioned for AI Studio) and also supports standard `VITE_FIREBASE_*` environment variables if you connect your own Firebase project (see `.env.example`).
   - Enable **Google Sign-In** in Firebase Console → Authentication → Sign-in method.
   - Ensure **Cloud Firestore** and **Firebase Storage** are enabled.
   - Deploy `firestore.rules` and `storage.rules`:
     ```bash
     firebase deploy --only firestore:rules,storage
     ```

4. **Run Locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Typecheck & Production Build**
   ```bash
   npm run lint
   npm run build
   ```

---

## Admin Dashboard Access

- Click **Admin** in the footer or navigate to `/#admin` (or click the Admin lock link in the footer).
- Sign in with your verified Google account (`armanmandal9098@gmail.com` or an admin UID registered in the `/admins` collection).
- Inside the Admin Dashboard you can:
  - Seed the initial sample catalog into Firestore with one click, or create new projects from scratch.
  - Upload thumbnail & gallery images to Firebase Storage (or attach verified image URLs).
  - Edit project pricing in INR (`₹`), toggle **Featured** and **Available** states, and delete projects with confirmation.
  - Review and manage **Purchase Enquiries** (`pending_enquiry`, `contacted`, `payment_link_sent`, `paid`, `completed`, `cancelled`) and **Contact Messages**.
  - Update **About Us** copy, studio statistics, and global contact / WhatsApp / social channels in real time.

---

## Razorpay Integration Readiness

The **Buy Now** checkout flow creates a `pending_enquiry` document in `/orders` with `paymentStatus: "enquiry_only"` and `paymentProvider: "razorpay_ready"`, clearly separating customer purchase enquiries from completed payments. To enable live Razorpay checkout later, implement a server endpoint that creates a Razorpay Order ID via `razorpay.orders.create({ amount: priceInr * 100, currency: "INR" })` and pass the returned `order_id` to `window.Razorpay(...)`, then verify the signature via webhook before updating `paymentStatus` to `"paid"`.
