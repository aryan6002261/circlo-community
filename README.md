# ◈ Circlo — Global AI-Powered Community Network

> **Connect worldwide. Roleplay with AI. Post rich media. Govern democratically.**

Circlo is an AI-powered, real-time social community platform built with **pure HTML5, Bootstrap 5.3 CSS, and Google Firebase Firestore**. Open `index.html` directly in your browser or deploy effortlessly to Vercel.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![Bootstrap 5](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Google Auth](https://img.shields.io/badge/Google_Auth-Gmail-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://firebase.google.com/docs/auth)
[![Dark Mode](https://img.shields.io/badge/Theme-Dark%20%26%20Light-0b0f19?style=for-the-badge)](https://getbootstrap.com/docs/5.3/customize/color-modes/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy_Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

---

## 🚀 Instant Quickstart

### 1. Open Locally
Double-click **`index.html`** or right-click `index.html` → **Open with (Chrome / Edge / Firefox / Safari)**.
The site loads immediately with complete Bootstrap 5 styling!

> **Note on Google Sign-In with local `file:///`:**  
> Browser security prevents OAuth popups on `file:///` URLs. For local testing with Gmail, run a quick local server:
> ```bash
> npx serve .
> # Or
> python -m http.server 3000
> ```
> And open `http://localhost:3000`. You can also click **"Preview as Guest"** to test everything right away.

---

## ✨ Features That Make Circlo Stand Out

### 🌙 1. Dark Mode & Modern Bootstrap 5
- Seamless 1-click Dark/Light mode toggle (`#theme-toggle-btn`) in the top navigation.
- Saved in `localStorage` with midnight slate accents and high-contrast readability.

### 🖼️ 2. Rich Media Posts (Images, Videos & Audio Notes)
- Attach **Images**, **Videos**, or **Audio Clips** directly in the Post Composer.
- Playable HTML5 `<video>` and `<audio>` players rendered right in the community feed.

### 🌐 3. Pre-Seeded Public Communities
- 🌍 **Worldwide Hub** — General global meeting point
- 🤖 **AI & Singularity** — LLMs, neural agents, and tech futures
- 🎮 **Gaming & Esports** — Clips, setups, and multiplayer squad talk
- 🎨 **Creators & Design** — UI/UX, 3D art, and graphic design
- 🚀 **Startups & Builders** — Indie hackers, SaaS metrics, build in public
- 🎭 **Roleplay & Lore** — Fantasy storytelling and tabletop lore
- 🎵 **Lofi & Music** — Chill beats, study playlists, audio snippets

### 🤖 4. AI Mode & Roleplay Lounge
- Dedicated AI Roleplay tab with 5 custom personas:
  - 🧙‍♂️ **Gandalf the Grey** — Arch-Mage of Middle-earth
  - 🤖 **Nova-7** — Cyberpunk AI Navigator (Neo-Tokyo 2099)
  - 🧠 **Aristotle** — Classical philosopher & virtue ethicist
  - 🐱 **Luna the Star-Weaver** — Cheerful anime companion
  - 🕵️ **Sherlock Holmes** — Consulting detective
- Chat 1-on-1, roleplay scenarios, and ask for wisdom.

### 💬 5. Autonomous Public AI Bots in Live Chat
- Active Community Bots participating in real-time chat:
  - `@CircloBot` — Official guide (answers questions on votekick, media, rules)
  - `@ByteVibe` — Tech & futuristic developer thoughts
  - `@EchoBard` — Poetic wisdom, quotes, and roleplay prompts
- Mention them in chat (e.g., `@CircloBot help`) for instant AI replies!

### ⚡ 6. Instant Mode
- Real-time status ticker at the top of the feed: *"What are you doing right now?"*
- Pick an activity emoji (🎧 Listening, 💻 Coding, ☕ Drinking, 🎮 Gaming) and broadcast your status to the world.

### 📱 7. Stories System
- Top carousel with colorful animated rings (Instagram/Snapchat style).
- Click to view full-screen stories with progress timers.
- Share your own Story with custom background gradients!

### 🎨 8. Profile Customizer (for Gmail Users)
- Design your profile with custom Avatar styles (Cyber Bot, Adventurer, Anime, Initials).
- Set unique badges (🚀 Explorer, 💻 Code Architect, 🧙‍♂️ Arcane Mage), bio, and status.

### 🔒 9. Guest Mode Protection
- Guests can browse, read stories, play arcade games, and chat with AI personas.
- Posting, live chatting, and community creation are protected to prevent spam and abuse.

### 🛡️ 10. Decentralized Votekick System (No Human Mods Needed)
- Members can initiate a votekick against any user for spam or harassment.
- Democratic banner: once 3 votes are reached, the target user is suspended for **24 hours**.

### 👑 11. Admin Mode (Password: `circlo`)
- Click **"Admin Portal"** on the login screen or profile dropdown.
- Enter password **`circlo`** to unlock:
  - Instant user ban/kick
  - Global Announcement Broadcast banner
  - Emergency reset controls

### 🕹️ 12. Arcade Minigames & Social Quests
- **Daily Quests**: Complete daily actions (+XP) to level up your Circlo profile!
- **Cyber Riddle**: Daily 5-letter Wordle-style mystery puzzle.
- **Orbit Reflex**: Test your reaction speed in milliseconds and see your cyber-rank.
- **AI Trivia Quiz**: Rapid-fire trivia questions with instant scoring.

---

## ☁️ Deploy to Vercel (Pure HTML Static Setup)

The old React files have been deleted entirely; Vercel now exclusively opens `index.html`.

### Deploy via GitHub:
```bash
git add .
git commit -m "Circlo: Full HTML5, Bootstrap 5, Dark Mode, AI Mode, Media & Votekick"
git push origin main
```
Import into Vercel. `vercel.json` ensures zero-build static hosting!

### Whitelist Domain in Firebase Console:
In [Firebase Console](https://console.firebase.google.com/) -> **Authentication** -> **Settings** -> **Authorized Domains**, add your Vercel URL (e.g. `circlo-community.vercel.app`).

---

## 📁 File Structure

```
circlo-community/
├── index.html               # Main standalone application (HTML5 + Bootstrap 5)
├── css/
│   └── style.css            # Custom styles, Dark Mode tokens, animations
├── js/
│   ├── firebase-config.js   # Firebase initialization & global credentials
│   ├── ai-engine.js         # AI Personas (Gandalf, Nova-7, etc.) & Public Bots
│   ├── minigames.js         # Cyber Riddle, Orbit Reflex, Trivia & Daily Quests
│   ├── auth.js              # Google Auth, Admin Mode ("circlo"), Guest protection
│   └── app.js               # Feed, Media posts, Live Chat, Stories, Votekick
├── firestore.rules          # Firestore rules for posts, communities, chat, votekick
├── vercel.json              # Static deployment configuration for Vercel
├── package.json             # NPM metadata and local serve scripts
└── README.md                # Documentation & feature guide
```

---

## 📄 License

MIT License. Built for global connection.
