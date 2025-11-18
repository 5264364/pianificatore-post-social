
import React, { useState, useEffect, useRef } from 'react';
import { usePosts } from '../context/PostContext';
import { Comment } from '../types';

interface CommentsProps {
  postId: string;
}

const Comments: React.FC<CommentsProps> = ({ postId }) => {
  const { getComments, addComment } = usePosts();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = getComments(postId, (fetchedComments) => {
      setComments(fetchedComments);
    });
    return () => unsubscribe();
  }, [postId, getComments]);

  useEffect(() => {
    // Scroll into view might not be needed if parent component handles scrolling
    // endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setIsSubmitting(true);
    try {
      await addComment(postId, newComment.trim());
      setNewComment('');
    } catch (error) {
      console.error("Impossibile aggiungere il commento:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col">
      <h3 className="text-lg font-bold text-slate-800 pb-4">Commenti</h3>
      <div className="space-y-4">
        {comments.map(comment => (
          <div key={comment.id} className="flex items-start space-x-3">
            <img 
              src={comment.authorPhotoURL || `https://ui-avatars.com/api/?name=${comment.authorName}&background=random`}
              alt={comment.authorName}
              className="w-8 h-8 rounded-full flex-shrink-0"
            />
            <div>
                <div className="bg-white p-3 rounded-lg rounded-tl-none border">
                    <p className="text-sm font-semibold text-slate-800">{comment.authorName}</p>
                    <p className="text-sm text-slate-600">{comment.text}</p>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                    {comment.createdAt.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
          </div>
        ))}
         <div ref={endOfMessagesRef} />
      </div>
      <div className="pt-4 mt-4 border-t bg-slate-50 -mx-4 px-4 pb-0">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Scrivi un commento..."
            className="flex-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            disabled={isSubmitting}
          />
          <button
            type="submit"
            disabled={isSubmitting || !newComment.trim()}
            className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-indigo-300"
          >
            Invia
          </button>
        </form>
      </div>
    </div>
  );
};

export default Comments;