import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { createPost } from "../firebase/posts";
import { getCommunities } from "../firebase/communities";
import { useAuth } from "../contexts/AuthContext";

export default function CreatePostModal({ onClose, onPostCreated }) {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [communityId, setCommunityId] = useState("");
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadCommunities = async () => {
      const data = await getCommunities();
      setCommunities(data);
      if (data.length > 0) {
        setCommunityId(data[0].id);
      }
    };
    loadCommunities();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content || !communityId || !user) return;

    setLoading(true);
    try {
      const selectedCommunity = communities.find(c => c.id === communityId);
      
      const newPost = await createPost(user.uid, {
        title,
        content,
        communityId,
        communityName: selectedCommunity?.name || communityId,
        communityIcon: selectedCommunity?.icon || "🌐",
        authorName: profile?.displayName || profile?.username || user.email.split("@")[0]
      });
      
      if (onPostCreated) onPostCreated(newPost);
      onClose();
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Create Post</h2>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Community</label>
            <select 
              value={communityId} 
              onChange={(e) => setCommunityId(e.target.value)}
              required
            >
              {communities.length === 0 && <option value="">Loading communities...</option>}
              {communities.map(c => (
                <option key={c.id} value={c.id}>
                  {c.icon} c/{c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Title</label>
            <input 
              type="text" 
              placeholder="What's on your mind?" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required 
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <textarea 
              placeholder="Add more details..." 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={5}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading || !communityId}>
              {loading ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
