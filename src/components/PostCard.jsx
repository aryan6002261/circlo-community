import { MessageSquare, Heart, Share, Bookmark } from "lucide-react";
import { useState } from "react";
import { toggleLikePost } from "../firebase/posts";
import { useAuth } from "../contexts/AuthContext";

export default function PostCard({ post }) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(post.likedBy?.includes(user?.uid) || false);
  const [likesCount, setLikesCount] = useState(post.likes || 0);

  const handleLike = async () => {
    if (!user) return;
    
    // Optimistic update
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);

    try {
      await toggleLikePost(post.id, user.uid, isLiked);
    } catch (error) {
      // Revert on error
      console.error("Error liking post:", error);
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev + 1 : prev - 1);
    }
  };

  const timeAgo = (dateInput) => {
    if (!dateInput) return "Just now";
    const date = dateInput.toDate ? dateInput.toDate() : new Date(dateInput);
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <article className="post">
      <div className="post-community">
        <span>{post.communityIcon || "🌐"}</span>
        <strong>c/{post.communityName || post.communityId}</strong>
        <span className="dot">•</span>
        <span>{timeAgo(post.createdAt)}</span>
      </div>

      <div className="post-author">
        <div className="author-avatar">
          {post.authorName?.charAt(0).toUpperCase() || "U"}
        </div>
        <div>
          <strong>{post.authorName || "Anonymous"}</strong>
          <small>{timeAgo(post.createdAt)}</small>
        </div>
      </div>

      <h2>{post.title}</h2>
      <p>{post.content}</p>

      <div className="post-actions">
        <button onClick={handleLike} style={{ color: isLiked ? '#ef4444' : 'inherit' }}>
          <Heart size={18} fill={isLiked ? '#ef4444' : 'none'} /> {likesCount}
        </button>

        <button>
          <MessageSquare size={18} /> {post.comments || 0}
        </button>

        <button>
          <Share size={18} /> Share
        </button>

        <button className="save-button">
          <Bookmark size={18} />
        </button>
      </div>
    </article>
  );
}
