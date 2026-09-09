import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  updateDoc,
  increment,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { db } from "./config";

// Get all posts (for home feed)
export const getAllPosts = async () => {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// Get posts for a specific community
export const getCommunityPosts = async (communityId) => {
  const q = query(
    collection(db, "posts"), 
    where("communityId", "==", communityId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// Create a new post
export const createPost = async (userId, data) => {
  const postRef = doc(collection(db, "posts"));
  
  const postData = {
    title: data.title,
    content: data.content,
    communityId: data.communityId,
    communityName: data.communityName,
    communityIcon: data.communityIcon,
    authorId: userId,
    authorName: data.authorName,
    createdAt: serverTimestamp(),
    likes: 0,
    likedBy: [],
    comments: 0
  };

  await setDoc(postRef, postData);
  return { id: postRef.id, ...postData };
};

// Like/Unlike a post
export const toggleLikePost = async (postId, userId, isCurrentlyLiked) => {
  const postRef = doc(db, "posts", postId);
  
  if (isCurrentlyLiked) {
    await updateDoc(postRef, {
      likes: increment(-1),
      likedBy: arrayRemove(userId)
    });
  } else {
    await updateDoc(postRef, {
      likes: increment(1),
      likedBy: arrayUnion(userId)
    });
  }
};
