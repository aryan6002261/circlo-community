import { useState } from "react";
import { X } from "lucide-react";
import { createCommunity } from "../firebase/communities";
import { useAuth } from "../contexts/AuthContext";

export default function CreateCommunityModal({ onClose, onCommunityCreated }) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("🌐");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !user) return;

    setLoading(true);
    try {
      const newCommunity = await createCommunity(user.uid, {
        name,
        description,
        icon
      });
      
      if (onCommunityCreated) onCommunityCreated(newCommunity);
      onClose();
    } catch (error) {
      console.error("Error creating community:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Create a Community</h2>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Name</label>
            <input 
              type="text" 
              placeholder="e.g. Design, Photography..." 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
              maxLength={30}
            />
            <small>This will be used in the URL (e.g. c/{name.toLowerCase().replace(/\s+/g, '-')})</small>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea 
              placeholder="What is this community about?" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Icon (Emoji)</label>
            <input 
              type="text" 
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              maxLength={2}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading || !name}>
              {loading ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
