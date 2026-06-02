# VenturePitch — Investor Dealflow Optimization Portal

VenturePitch is a premium, full-stack web application designed to bridge the gap between early-stage entrepreneurs and angel investors. Inspired by short-form video engagement patterns, the platform introduces a curated, "TikTok-style" video discovery feed where founders showcase structured, executive 3-minute "elevator pitches" alongside verified corporate profiles, slide decks, and financial trackers. 

---

## 🚀 Key Features

### For Investors
* **TikTok-Inspired Discovery Feed:** Seamless vertical interaction loop optimized for rapid review and vetting of startup investment pitches.
* **Granular Deal Tracking:** Real-time visual progress monitoring of funding metrics (e.g., Target vs. Amount Raised, Equity Offered, Revenue Stages).
* **Dedicated Watchlists:** Save and track target operations directly via intuitive custom global state management context.
* **Secure Seeding Channels:** Built-in "Express Interest" mechanism enabling investors to securely initiate discussions with specific funding brackets.

### For Entrepreneurs
* **Strict Pitch Constraints:** Explicitly bounded 3-minute video pitch rules forcing highly optimized, concise business models.
* **Administrative Moderation Vetting:** Safe portal logic ensuring team credentials, pitch decks, and regulatory data pass platform screening before rendering live.
* **Structured Pitch Dashboards:** Complete profile building tools detailing industry classifications, exact equity distributions, and regional metrics.

---

## 🛠️ Technical Stack & Architecture

* **Frontend Framework:** React (TypeScript) with `Functional Components` and strict typing protocols.
* **State & Data Architecture:** Centralized `DatabaseContext` abstraction enabling highly modular data synchronization, authentication verification, and state isolation.
* **Styling & UI:** Tailwind CSS custom configurations (`bg-vp-navy`, custom gradient text clipping layers) delivering a premium, enterprise-grade dark aesthetic.
* **Iconography:** Lucide React for consistent, high-fidelity visual context.
* **Build Tooling & Optimization:** Configured via Vite for extremely high-efficiency asset bundling and production performance routing.

---

## 📁 Core Component Highlight: `LandingPage.tsx`

The core entry-point component demonstrates advanced UI design practices:
* **Autoplay & Intersection Performance:** Robust lifecycle management handling modern browser media constraints seamlessly (`videoRef.current.play().catch()`).
* **Interactive UX States:** Fully controllable micro-interactions for FAQ accordion loops, carousel media index variations, and context-dependent UI triggers based on authentication layers (`currentUser`).
* **Scannable UI Layouts:** Engineered into clear, scannable blocks featuring complex progress tracking layers calculations mapped out using localized state indicators.

---

## 💻 Getting Started Locally

### Prerequisites
* Node.js (v18 or higher recommended)
* npm or yarn

### Installation & Run Steps

1. **Clone the Repository:**
```bash
   git clone [https://github.com/YOUR_USERNAME/venturepitch.git](https://github.com/YOUR_USERNAME/venturepitch.git)
   cd venturepitch