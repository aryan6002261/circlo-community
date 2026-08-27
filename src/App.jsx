import { useEffect, useState } from "react";
import "./App.css";

import Login from "./components/Login";
import Signup from "./components/Signup";
import { listenToAuth, logoutUser } from "./firebase/auth";
import { getUserProfile } from "./firebase/users";

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authScreen, setAuthScreen] = useState("login");

  const [activeNav, setActiveNav] = useState("Home");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [profile, setProfile] = useState(null);

  const communities = [
    { name: "Technology", members: "24.8K", icon: "💻" },
    { name: "Gaming", members: "18.2K", icon: "🎮" },
    { name: "Programming", members: "15.7K", icon: "⌨️" },
    { name: "Music", members: "12.4K", icon: "🎵" },
  ];

  const posts = [
    {
      community: "Programming",
      icon: "⌨️",
      author: "Alex Morgan",
      time: "2h ago",
      title: "What are you building this week?",
      content:
        "I'm working on a new React project and experimenting with real-time features. What are you guys working on?",
      comments: 34,
      likes: 128,
    },
    {
      community: "Technology",
      icon: "💻",
      author: "Sarah Chen",
      time: "4h ago",
      title:
        "What's one technology you think will change the next 5 years?",
      content:
        "AI is obviously moving incredibly fast, but I'm curious what other technologies everyone thinks will have a major impact.",
      comments: 67,
      likes: 241,
    },
    {
      community: "Gaming",
      icon: "🎮",
      author: "Jordan Lee",
      time: "6h ago",
      title: "What game are you currently playing?",
      content:
        "Looking for something new to play this weekend. Drop your recommendations below!",
      comments: 51,
      likes: 96,
    },
  ];

  // Watch Firebase authentication state
  useEffect(() => {
    const unsubscribe = listenToAuth((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  // Load the Firestore profile whenever the logged-in user changes
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setProfile(null);
        return;
      }

      try {
        const userProfile = await getUserProfile(user.uid);

        console.log("Circlo profile:", userProfile);

        setProfile(userProfile);
      } catch (error) {
        console.error(
          "Failed to load user profile:",
          error
        );

        setProfile(null);
      }
    };

    loadProfile();
  }, [user]);

  // Loading screen
  if (authLoading) {
    return (
      <div className="auth-loading">
        <div className="auth-logo">◈</div>
        <h2>Circlo</h2>
        <p>Loading...</p>
      </div>
    );
  }

  // Authentication screens
  if (!user) {
    if (authScreen === "signup") {
      return (
        <Signup
          onSignup={setUser}
          onSwitchToLogin={() => setAuthScreen("login")}
        />
      );
    }

    return (
      <Login
        onLogin={setUser}
        onSwitchToSignup={() => setAuthScreen("signup")}
      />
    );
  }

  // User information
  const userEmail = user.email || "";

  const userName =
    profile?.displayName ||
    profile?.username ||
    userEmail.split("@")[0] ||
    "User";

  const userInitial = userName
    .charAt(0)
    .toUpperCase();

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">◈</div>
          <span>Circlo</span>
        </div>

        <button className="create-post">
          <span>＋</span>
          Create Post
        </button>

        <nav className="main-nav">
          {[
            ["⌂", "Home"],
            ["◉", "Discover"],
            ["💬", "Messages"],
            ["🔔", "Notifications"],
          ].map(([icon, name]) => (
            <button
              key={name}
              className={`nav-item ${
                activeNav === name ? "active" : ""
              }`}
              onClick={() => setActiveNav(name)}
            >
              <span>{icon}</span>
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-section">
          <div className="section-heading">
            <span>Your Communities</span>

            <button>＋</button>
          </div>

          {communities.map((community) => (
            <button
              className="community-item"
              key={community.name}
            >
              <span className="community-icon">
                {community.icon}
              </span>

              <span className="community-info">
                <strong>{community.name}</strong>

                <small>
                  {community.members} members
                </small>
              </span>
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button
            className="nav-item"
            onClick={() => setActiveNav("Settings")}
          >
            <span>⚙</span>
            Settings
          </button>

          <div className="user-card-wrapper">
            <button
              className="user-card"
              onClick={() =>
                setShowUserMenu(!showUserMenu)
              }
            >
              <div className="user-avatar">
                {userInitial}
              </div>

              <div>
                <strong>{userName}</strong>
                <small>{userEmail}</small>
              </div>

              <span>•••</span>
            </button>

            {showUserMenu && (
              <div className="user-menu">
                <div className="user-menu-info">
                  <strong>{userName}</strong>

                  <small>{userEmail}</small>
                </div>

                <button
                  onClick={async () => {
                    try {
                      await logoutUser();
                      setShowUserMenu(false);
                    } catch (error) {
                      console.error(
                        "Logout failed:",
                        error
                      );
                    }
                  }}
                >
                  ↪ Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand">
            <div className="brand-icon">◈</div>
            <strong>Circlo</strong>
          </div>

          <div className="search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search communities, posts, people..."
            />
          </div>

          <button className="mobile-menu">
            ☰
          </button>
        </header>

        <div className="content">
          <section className="feed">
            <div className="feed-header">
              <div>
                <span className="eyebrow">
                  COMMUNITY
                </span>

                <h1>Home</h1>
              </div>

              <button className="filter-button">
                Latest <span>⌄</span>
              </button>
            </div>

            <div className="welcome-card">
              <div>
                <span className="welcome-label">
                  WELCOME TO CIRCLO
                </span>

                <h2>
                  Find your people.
                  <br />
                  Start a conversation.
                </h2>

                <p>
                  Discover communities, share ideas, and
                  connect with people who share your
                  interests.
                </p>

                <button className="explore-button">
                  Explore Communities →
                </button>
              </div>

              <div className="welcome-orbit">
                <span>◈</span>
              </div>
            </div>

            <div className="posts">
              {posts.map((post) => (
                <article
                  className="post"
                  key={post.title}
                >
                  <div className="post-community">
                    <span>{post.icon}</span>

                    <strong>
                      c/{post.community}
                    </strong>

                    <span className="dot">•</span>

                    <span>{post.time}</span>
                  </div>

                  <div className="post-author">
                    <div className="author-avatar">
                      {post.author.charAt(0)}
                    </div>

                    <div>
                      <strong>{post.author}</strong>

                      <small>{post.time}</small>
                    </div>
                  </div>

                  <h2>{post.title}</h2>

                  <p>{post.content}</p>

                  <div className="post-actions">
                    <button>
                      ♡ {post.likes}
                    </button>

                    <button>
                      ◯ {post.comments}
                    </button>

                    <button>
                      ↗ Share
                    </button>

                    <button className="save-button">
                      ⌑
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="right-panel">
            <div className="panel-card">
              <div className="panel-title">
                <h3>Trending Communities</h3>

                <button>See all</button>
              </div>

              {communities.slice(0, 3).map(
                (community, index) => (
                  <div
                    className="trending-item"
                    key={community.name}
                  >
                    <span className="rank">
                      {index + 1}
                    </span>

                    <span className="trending-icon">
                      {community.icon}
                    </span>

                    <div>
                      <strong>
                        c/{community.name}
                      </strong>

                      <small>
                        {community.members} members
                      </small>
                    </div>

                    <button>Join</button>
                  </div>
                )
              )}
            </div>

            <div className="panel-card online-card">
              <div className="panel-title">
                <h3>People online</h3>

                <span className="online-count">
                  ● 1,284
                </span>
              </div>

              <div className="online-avatars">
                <span>J</span>
                <span>M</span>
                <span>S</span>
                <span>R</span>
                <span>+</span>
              </div>

              <p>
                People are active across Circlo right now.
              </p>
            </div>

            <div className="ai-card">
              <div className="ai-card-icon">
                ✦
              </div>

              <div>
                <span>COMING SOON</span>

                <h3>Circlo AI</h3>

                <p>
                  Get summaries, recommendations, and
                  smarter community discovery.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default App;
