
import React from 'react';
import { usePosts } from '../context/PostContext';
import PostCard from './PostCard';
import { Post, SocialPlatform, PostStatus } from '../types';

interface FeedViewProps {
  onEditPost: (post: Post) => void;
  filterPlatform: SocialPlatform | 'All';
  filterStatus: PostStatus | 'All';
}

const FeedView: React.FC<FeedViewProps> = ({ onEditPost, filterPlatform, filterStatus }) => {
  const { posts, loading } = usePosts();

  const filteredPosts = posts.filter(post => {
      if (filterPlatform !== 'All' && post.platform !== filterPlatform) return false;
      if (filterStatus !== 'All' && post.status !== filterStatus) return false;
      return true;
  });

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Caricamento post...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      {filteredPosts.length > 0 ? (
        filteredPosts.map(post => (
          <PostCard key={post.id} post={post} onEdit={onEditPost} />
        ))
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-dashed border-slate-300">
          <h3 className="text-lg font-semibold text-slate-700">Nessun post trovato</h3>
          <p className="text-slate-500 mt-2">Prova a modificare i filtri o crea un nuovo post.</p>
        </div>
      )}
    </div>
  );
};

export default FeedView;
