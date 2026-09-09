import { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import "./App.css";

import Login from "./components/Login";
import Signup from "./components/Signup";
import { logoutUser } from "./firebase/auth";
import { getCommunities } from "./firebase/communities";
import { useAuth } from "./contexts/AuthContext";

import Home from "./pages/Home";
import Community from "./pages/Community";
import CreatePostModal from "./components/CreatePostModal";
import CreateCommunityModal from "./components/CreateCommunityModal";

function App() {
  const { user, profile, loading: authLoading } = useAuth();
  const [authScreen, setAuthScreen] = useState("login");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarCommunities, setSidebarCommunities] = useState([]);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateCommunity, setShowCreateCommunity] = useState(false);

  useEffect(() => {
    if (user) {
      getCommunities().then(setSidebarCommunities).catch(console.error);
    }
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
      return <Signup onSwitchToLogin={() => setAuthScreen("login")} />;
    }
    return <Login onSwitchToSignup={() => setAuthScreen("signup")} />;
  }

  // User information
  const userEmail = user.email || "";
  const userName = profile?.displayName || profile?.username || userEmail.split("@")[0] || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  const activeNav = location.pathname === "/" ? "Home" : "Discover";

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">◈</div>
          <span>Circlo</span>
        </div>

        <button className="create-post" onClick={() => setShowCreatePost(true)}>
          <span>＋</span>
          Create Post
        </button>

        <nav className="main-nav">
          {[
            { icon: "⌂", name: "Home", path: "/" },
            { icon: "◉", name: "Discover", path: "/discover" },
            { icon: "💬", name: "Messages", path: "/messages" },
            { icon: "🔔", name: "Notifications", path: "/notifications" },
          ].map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`nav-item ${activeNav === item.name || location.pathname === item.path ? "active" : ""}`}
              style={{ textDecoration: 'none' }}
            >
              <span>{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="sidebar-section">
          <div className="section-heading">
            <span>Communities</span>
            <button onClick={() => setShowCreateCommunity(true)}>＋</button>
          </div>

          <div style={{ overflowY: 'auto', flex: 1, paddingBottom: '10px' }}>
            {sidebarCommunities.map((community) => (
              <Link
                to={`/c/${community.id}`}
                className={`community-item ${location.pathname === `/c/${community.id}` ? "active" : ""}`}
                key={community.id}
                style={{ textDecoration: 'none' }}
              >
                <span className="community-icon">{community.icon}</span>
                <span className="community-info">
                  <strong>{community.name}</strong>
                  <small>{community.memberCount || 0} members</small>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <span>⚙</span>
            Settings
          </button>

          <div className="user-card-wrapper">
            <button className="user-card" onClick={() => setShowUserMenu(!showUserMenu)}>
              <div className="user-avatar">{userInitial}</div>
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
                      console.error("Logout failed:", error);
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
            <input type="text" placeholder="Search communities, posts, people..." />
          </div>
          <button className="mobile-menu">☰</button>
        </header>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/c/:id" element={<Community />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      {showCreatePost && (
        <CreatePostModal 
          onClose={() => setShowCreatePost(false)} 
          onPostCreated={(post) => {
            window.location.reload(); 
          }} 
        />
      )}
      
      {showCreateCommunity && (
        <CreateCommunityModal 
          onClose={() => setShowCreateCommunity(false)} 
          onCommunityCreated={(community) => {
            setSidebarCommunities(prev => [...prev, community]);
            navigate(`/c/${community.id}`);
          }} 
        />
      )}
    </div>
  );
}

export default App;
