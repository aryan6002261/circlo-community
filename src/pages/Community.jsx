import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import PostCard from "../components/PostCard";
import { getCommunityPosts } from "../firebase/posts";
import { getCommunity, joinCommunity, leaveCommunity } from "../firebase/communities";
import { useAuth } from "../contexts/AuthContext";

export default function Community() {
  const { id } = useParams();
  const { user } = useAuth();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [communityData, postsData] = await Promise.all([
          getCommunity(id),
          getCommunityPosts(id)
        ]);
        
        setCommunity(communityData);
        setPosts(postsData);
        
        if (communityData && user) {
          setIsMember(communityData.members?.includes(user.uid) || false);
        }
      } catch (error) {
        console.error("Failed to load community data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, user]);

  const handleJoinToggle = async () => {
    if (!user || !community) return;
    
    // Optimistic update
    setIsMember(!isMember);
    setCommunity(prev => ({
      ...prev,
      memberCount: isMember ? Math.max(0, prev.memberCount - 1) : prev.memberCount + 1
    }));

    try {
      if (isMember) {
        await leaveCommunity(id, user.uid);
      } else {
        await joinCommunity(id, user.uid);
      }
    } catch (error) {
      console.error("Error toggling join status:", error);
      // Revert on error
      setIsMember(!isMember);
      setCommunity(prev => ({
        ...prev,
        memberCount: isMember ? prev.memberCount + 1 : Math.max(0, prev.memberCount - 1)
      }));
    }
  };

  if (loading) {
    return (
      <div className="content">
        <section className="feed" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <p className="loading-text">Loading community...</p>
        </section>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="content">
        <section className="feed">
          <div className="empty-state">
            <h2>Community not found</h2>
            <p>The community c/{id} does not exist or has been deleted.</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="content">
      <section className="feed">
        <div className="community-banner" style={{
          background: 'linear-gradient(135deg, rgba(37,99,235,0.1), rgba(79,70,229,0.1))',
          padding: '40px 24px',
          borderRadius: '16px',
          marginBottom: '32px',
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          <div style={{
            fontSize: '64px',
            lineHeight: 1,
            background: 'rgba(255,255,255,0.1)',
            padding: '16px',
            borderRadius: '24px'
          }}>
            {community.icon}
          </div>
          
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '32px' }}>c/{community.name}</h1>
            <p style={{ margin: '0 0 16px 0', color: 'rgba(255,255,255,0.7)' }}>
              {community.description || `Welcome to the ${community.name} community!`}
            </p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <strong style={{ fontSize: '14px' }}>{community.memberCount || 0} members</strong>
              <button 
                onClick={handleJoinToggle}
                className={isMember ? "btn-secondary" : "btn-primary"}
                style={{ padding: '8px 24px', borderRadius: '20px', fontWeight: 'bold' }}
              >
                {isMember ? "Joined" : "Join"}
              </button>
            </div>
          </div>
        </div>

        <div className="feed-header">
          <div>
            <span className="eyebrow">POSTS</span>
            <h2>Latest Discussions</h2>
          </div>
        </div>

        <div className="posts">
          {posts.length > 0 ? (
            posts.map(post => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="empty-state">
              <p>No posts in this community yet. Be the first to start a conversation!</p>
            </div>
          )}
        </div>
      </section>

      <aside className="right-panel">
        <div className="panel-card">
          <div className="panel-title">
            <h3>About Community</h3>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', lineHeight: '1.5' }}>
            {community.description || `A place for everything related to ${community.name}.`}
          </p>
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>Created</span>
              <span style={{ fontSize: '13px' }}>
                {community.createdAt ? new Date(community.createdAt.toDate()).toLocaleDateString() : 'Recently'}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
