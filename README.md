# ◈ Circlo — Global Community Network

> **Find your people. Start a conversation. Connect worldwide in real-time.**

Circlo is a modern, real-time community platform built with **clean HTML5, Bootstrap 5 CSS, and Google Firebase Firestore**. Open `index.html` directly in your browser or deploy instantly to Vercel.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![Bootstrap 5](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Google Auth](https://img.shields.io/badge/Google_Auth-Gmail-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://firebase.google.com/docs/auth)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy_Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

---

## 🚀 Instant Quickstart

### 1. Open Locally
Simply double-click **`index.html`** or right-click `index.html` → **Open with (Chrome / Edge / Firefox / Safari)**.
The site will immediately load with full Bootstrap 5 styling!

> **Note on Gmail / Google Sign-In with local `file:///`:**  
> Browser security blocks Google OAuth popups from running directly on `file:///` origins. To sign in with your real Gmail account locally, run a lightweight local server:
> ```bash
> npx serve .
> # Or run:
> python -m http.server 3000
> ```
> Then open `http://localhost:3000`. You can also click **"Quick Guest / Demo Access"** to preview and test right from `file:///`.

---

## 🌍 Global Real-Time Features

- **Google / Gmail Authentication**: One-click Sign-in with Google, syncing user profile picture, display name, and email.
- **Zero Dummy Messages**: Every single post, comment, message, and community is live and synchronized directly with Google Cloud Firestore.
- **Worldwide Feed**: Post discussions, share links, and interact with members across different global communities.
- **Real-Time Like Counters**: Like and unlike posts with instant count updates synced across all connected devices worldwide.
- **Interactive Comments & Discussions**: Real-time replies under every post.
- **Global Live Chat Room**: Send live messages in the worldwide chat ticker and talk to anyone connected right now.
- **Custom Communities**: Create your own topic circles (Tech, Design, AI, Startups, etc.) and join existing ones.
- **Responsive Bootstrap 5 UI**: Clean, mobile-friendly design with responsive sidebars, modals, and offcanvas chat.

---

## ☁️ Deploy to Vercel

Circlo is 100% static and zero-config deployment ready for Vercel.

### Method 1: Push to GitHub
1. Commit and push your repository to GitHub:
   ```bash
   git add .
   git commit -m "Circlo: HTML + Bootstrap + Gmail Auth + Firestore"
   git push origin main
   ```
2. In [Vercel Dashboard](https://vercel.com/new), import your repository and click **Deploy**. Vercel serves `index.html` automatically!

### Method 2: Deploy with Vercel CLI
```bash
npx vercel --prod
```

### ⚙️ Whitelist your Vercel Domain for Google Sign-In
To enable Google / Gmail login on your live Vercel URL:
1. Go to your [Firebase Console](https://console.firebase.google.com/) -> Select **circlo-community**.
2. Navigate to **Authentication** -> **Settings** tab.
3. Scroll to **Authorized domains**.
4. Click **Add domain** and enter your Vercel domain (e.g., `circlo-community.vercel.app`).

---

## 📁 Project Structure

```
circlo-community/
├── index.html               # Main standalone application (HTML5 + Bootstrap 5)
├── css/
│   └── style.css            # Custom modern Bootstrap styling & animations
├── js/
│   ├── firebase-config.js   # Firebase initialization & global credentials
│   ├── auth.js              # Gmail / Google Sign-In & session state management
│   └── app.js               # Global communities, posts, live chat & Firestore engine
├── firestore.rules          # Security rules for Firestore collections
├── vercel.json              # Vercel static routing configuration
├── package.json             # NPM metadata and local serve scripts
└── README.md                # Documentation
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
