import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  updateDoc,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { db } from "./config";

// Get all communities
export const getCommunities = async () => {
  const q = query(collection(db, "communities"), orderBy("memberCount", "desc"));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// Get a single community
export const getCommunity = async (communityId) => {
  const docRef = doc(db, "communities", communityId);
  const snapshot = await getDoc(docRef);
  
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() };
};

// Create a new community
export const createCommunity = async (userId, data) => {
  // Use lowercase name as ID, remove spaces
  const id = data.name.toLowerCase().replace(/\s+/g, '-');
  const communityRef = doc(db, "communities", id);
  
  const communityData = {
    name: data.name,
    description: data.description || "",
    icon: data.icon || "🌐",
    creatorId: userId,
    createdAt: serverTimestamp(),
    memberCount: 1,
    members: [userId]
  };

  await setDoc(communityRef, communityData);
  return { id: communityRef.id, ...communityData };
};

// Join a community
export const joinCommunity = async (communityId, userId) => {
  const communityRef = doc(db, "communities", communityId);
  await updateDoc(communityRef, {
    members: arrayUnion(userId)
  });
};

// Leave a community
export const leaveCommunity = async (communityId, userId) => {
  const communityRef = doc(db, "communities", communityId);
  await updateDoc(communityRef, {
    members: arrayRemove(userId)
  });
};
