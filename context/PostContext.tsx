import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { Post, Comment, PostStatus } from '../types';
import { db, storage } from '../firebaseConfig';
import {
  collection,
  query,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc, // Import getDoc
  Timestamp,
  orderBy,
  WithFieldValue,
  DocumentData,
  where,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { useProjects } from './ProjectContext';
import { useAuth } from '../hooks/useAuth';

interface PostContextState {
  posts: Post[];
  loading: boolean;
  addPost: (post: Omit<Post, 'id' | 'createdAt'>) => Promise<void>;
  updatePost: (post: Post) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  duplicatePost: (post: Post) => Promise<void>;
  getComments: (postId: string, callback: (comments: Comment[]) => void) => () => void;
  addComment: (postId: string, text: string) => Promise<void>;
}

const PostContext = createContext<PostContextState | undefined>(undefined);

export const PostProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { selectedProjectId, currentUserRole } = useProjects();
  const { user } = useAuth();

  // Logica di pulizia automatica (Auto-Cleanup)
  useEffect(() => {
    const performCleanup = async () => {
        if (!selectedProjectId || currentUserRole !== 'admin') return;

        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - 45); // 45 giorni fa

        // Query per trovare i post vecchi
        const oldPostsQuery = query(
            collection(db, 'projects', selectedProjectId, 'posts'),
            where('scheduledAt', '<', cutoffDate)
        );

        try {
            const snapshot = await getDocs(oldPostsQuery);
            
            if (!snapshot.empty) {
                console.log(`Avvio pulizia automatica: trovati ${snapshot.size} post più vecchi di 45 giorni.`);
                
                // Delete associated storage files for old posts
                for (const doc of snapshot.docs) {
                    const postData = doc.data() as Post;
                    if (postData.mediaUrls && postData.mediaUrls.length > 0) {
                        for (const url of postData.mediaUrls) {
                            // Non eliminare link esterni (es. YouTube)
                            if (url.includes('firebasestorage.googleapis.com')) {
                                try {
                                    const fileRef = ref(storage, url);
                                    await deleteObject(fileRef);
                                } catch (storageError: any) {
                                    if (storageError.code !== 'storage/object-not-found') {
                                        console.error("Errore pulizia file storage:", storageError);
                                    }
                                }
                            }
                        }
                    }
                }
                
                // Batch delete firestore documents
                const batch = writeBatch(db);
                snapshot.docs.forEach((doc) => {
                    batch.delete(doc.ref);
                });

                await batch.commit();
                console.log('Pulizia completata. Memoria liberata.');
            }
        } catch (error) {
            console.error("Errore durante la pulizia automatica dei post:", error);
        }
    };

    performCleanup();
  }, [selectedProjectId, currentUserRole]);

  useEffect(() => {
    if (!selectedProjectId) {
      setPosts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const postsCollection = collection(db, 'projects', selectedProjectId, 'posts');
    const q = query(postsCollection, orderBy('scheduledAt', 'asc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData: Post[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        // Migration logic on the fly
        let mediaUrls = data.mediaUrls || [];
        if (mediaUrls.length === 0 && data.image) {
            mediaUrls = [data.image];
        }
        
        return {
          id: doc.id,
          ...data,
          mediaUrls,
          scheduledAt: (data.scheduledAt as Timestamp).toDate(),
          createdAt: (data.createdAt as Timestamp).toDate(),
          isPinned: data.isPinned || false,
        } as Post;
      });
      
      // Ordinamento Client-Side: Prima i pinnati, poi per data (crescente)
      postsData.sort((a, b) => {
          if (a.isPinned === b.isPinned) {
              return a.scheduledAt.getTime() - b.scheduledAt.getTime();
          }
          return a.isPinned ? -1 : 1; // I pinnati (true) vengono prima
      });

      setPosts(postsData);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching posts: ", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [selectedProjectId]);

  const addPost = async (post: Omit<Post, 'id' | 'createdAt'>) => {
    if (!selectedProjectId) throw new Error("Nessun progetto selezionato");
    
    const postData = { ...post, mediaUrls: post.mediaUrls || [] };
    delete (postData as any).image; // Remove legacy image field

    await addDoc(collection(db, 'projects', selectedProjectId, 'posts'), {
        ...postData,
        isPinned: postData.isPinned ?? false, // Usa il valore passato o false
        createdAt: new Date(),
    } as WithFieldValue<DocumentData>);
  };

  const updatePost = async (post: Post) => {
    if (!post.id) throw new Error("L'ID del post è necessario per l'aggiornamento");
    if (!selectedProjectId) throw new Error("Nessun progetto selezionato");
    const postRef = doc(db, 'projects', selectedProjectId, 'posts', post.id);
    const postToUpdate = { ...post };
    delete postToUpdate.id; 
    delete (postToUpdate as any).image;
    await updateDoc(postRef, postToUpdate as WithFieldValue<DocumentData>);
  };

  const deletePost = async (id: string) => {
    if (!selectedProjectId) throw new Error("Nessun progetto selezionato");
    const postRef = doc(db, 'projects', selectedProjectId, 'posts', id);

    try {
        // Step 1: Get the post document to find media URLs
        const postSnap = await getDoc(postRef);
        if (postSnap.exists()) {
            const postData = postSnap.data() as Post;
            // Step 2: Delete any associated files from Firebase Storage
            if (postData.mediaUrls && postData.mediaUrls.length > 0) {
                for (const url of postData.mediaUrls) {
                    // Only attempt to delete files stored in Firebase Storage
                    if (url.includes('firebasestorage.googleapis.com')) {
                        try {
                            const fileRef = ref(storage, url);
                            await deleteObject(fileRef);
                        } catch (storageError: any) {
                            // If file doesn't exist, we can ignore the error
                            if (storageError.code !== 'storage/object-not-found') {
                                console.error(`Failed to delete file from storage: ${url}`, storageError);
                            }
                        }
                    }
                }
            }
        }
        
        // Step 3: Delete the post document from Firestore
        await deleteDoc(postRef);

    } catch (error) {
        console.error("Error during post deletion process:", error);
        throw error;
    }
  };

  const duplicatePost = async (post: Post) => {
      if (!selectedProjectId) throw new Error("Nessun progetto selezionato");
      
      const newPost = { ...post };
      delete newPost.id;
      
      // Set status to draft for safety and unpin
      newPost.status = PostStatus.Draft;
      newPost.isPinned = false;
      
      await addDoc(collection(db, 'projects', selectedProjectId, 'posts'), {
          ...newPost,
          createdAt: new Date(),
      } as WithFieldValue<DocumentData>);
  };

  const getComments = (postId: string, callback: (comments: Comment[]) => void) => {
    if (!selectedProjectId) return () => {};
    const commentsCollection = collection(db, 'projects', selectedProjectId, 'posts', postId, 'comments');
    const q = query(commentsCollection, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const commentsData: Comment[] = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: (doc.data().createdAt as Timestamp).toDate(),
        } as Comment));
        callback(commentsData);
    });

    return unsubscribe;
  };

  const addComment = async (postId: string, text: string) => {
    if (!selectedProjectId) throw new Error("Nessun progetto selezionato");
    
    const commentsCollection = collection(db, 'projects', selectedProjectId, 'posts', postId, 'comments');
    
    const authorUid = user ? user.uid : 'local-user';
    const authorName = user ? (user.displayName || 'Utente') : 'Utente Locale';
    const authorPhotoURL = user ? (user.photoURL || '') : '';

    await addDoc(commentsCollection, {
        text,
        authorUid,
        authorName,
        authorPhotoURL,
        createdAt: new Date(),
    });
  };

  const value = { posts, loading, addPost, updatePost, deletePost, duplicatePost, getComments, addComment };

  return (
    <PostContext.Provider value={value}>
      {children}
    </PostContext.Provider>
  );
};

export const usePosts = (): PostContextState => {
  const context = useContext(PostContext);
  if (!context) {
    throw new Error('usePosts must be used within a PostProvider');
  }
  return context;
};