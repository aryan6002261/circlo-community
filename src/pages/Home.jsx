import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PostCard from "../components/PostCard";
import { getAllPosts } from "../firebase/posts";
import { getCommunities } from "../firebase/communities";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [postsData, communitiesData] = await Promise.all([
          getAllPosts(),
          getCommunities()
        ]);
        setPosts(postsData);
        setCommunities(communitiesData);
      } catch (error) {
        console.error("Failed to load home data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <div className="content">
      <section className="feed">
        <div className="feed-header">
          <div>
            <span className="eyebrow">COMMUNITY</span>
            <h1>Home</h1>
          </div>
          <button className="filter-button">
            Latest <span>⌄</span>
          </button>
        </div>

        <div className="welcome-card">
          <div>
            <span className="welcome-label">WELCOME TO CIRCLO</span>
            <h2>
              Find your people.
              <br />
              Start a conversation.
            </h2>
            <p>
              Discover communities, share ideas, and connect with people who share your interests.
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
          {loading ? (
            <p className="loading-text">Loading posts...</p>
          ) : posts.length > 0 ? (
            posts.map(post => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="empty-state">
              <p>No posts yet. Be the first to start a conversation!</p>
            </div>
          )}
        </div>
      </section>

      <aside className="right-panel">
        <div className="panel-card">
          <div className="panel-title">
            <h3>Trending Communities</h3>
            <button>See all</button>
          </div>

          {loading ? (
            <p className="loading-text">Loading...</p>
          ) : (
            communities.slice(0, 5).map((community, index) => (
              <div className="trending-item" key={community.id}>
                <span className="rank">{index + 1}</span>
                <span className="trending-icon">{community.icon}</span>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <Link to={`/c/${community.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <strong style={{ display: 'block', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      c/{community.name}
                    </strong>
                  </Link>
                  <small>{community.memberCount || 0} members</small>
                </div>
                <button>Join</button>
              </div>
            ))
          )}
        </div>

        <div className="panel-card online-card">
          <div className="panel-title">
            <h3>People online</h3>
            <span className="online-count">● 1,284</span>
          </div>
          <div className="online-avatars">
            <span>J</span>
            <span>M</span>
            <span>S</span>
            <span>R</span>
            <span>+</span>
          </div>
          <p>People are active across Circlo right now.</p>
        </div>

        <div className="ai-card">
          <div className="ai-card-icon">✦</div>
          <div>
            <span>COMING SOON</span>
            <h3>Circlo AI</h3>
            <p>Get summaries, recommendations, and smarter community discovery.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
