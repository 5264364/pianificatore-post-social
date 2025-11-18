
import React from 'react';
import { Post, ProfileData, MediaType } from '../../types';
import { ImagePlusIcon, VideoIcon, CarouselIcon } from '../Icons';

interface PreviewProps {
  posts: Post[];
  profileData: ProfileData;
  onEditPost: (post: Post) => void;
  onEditProfile: () => void;
  isAdmin: boolean;
}

const InstagramPreview: React.FC<PreviewProps> = ({ posts, profileData, onEditPost, onEditProfile, isAdmin }) => {
  
  const getMediaIcon = (post: Post) => {
      if (post.mediaType === 'video') return <VideoIcon className="w-6 h-6 text-white drop-shadow-md" />;
      if (post.mediaType === 'carousel' || (post.mediaUrls && post.mediaUrls.length > 1)) return <CarouselIcon className="w-6 h-6 text-white drop-shadow-md" />;
      return null;
  };

  const getThumbnail = (post: Post) => {
      if (post.mediaUrls && post.mediaUrls.length > 0) {
          // Se è un video e abbiamo solo l'URL del video, non possiamo generare thumbnail facilmente in HTML puro senza canvas, 
          // ma possiamo mostrare un video tag muto per la preview o la prima immagine se mista.
          if (post.mediaType === 'video') {
              return <video src={post.mediaUrls[0]} className="w-full h-full object-cover" muted />;
          }
          return <img src={post.mediaUrls[0]} alt="post" className="w-full h-full object-cover" />;
      }
      // Fallback
      if (post.image) return <img src={post.image} alt="post" className="w-full h-full object-cover" />;
      
      return (
        <div className="w-full h-full flex items-center justify-center">
            <ImagePlusIcon className="w-12 h-12 text-slate-300" />
        </div>
      );
  };

  return (
    <div className="bg-white font-sans">
      {/* Profile Header */}
      <header className="p-4 border-b flex items-center">
        <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-slate-200 flex-shrink-0 mr-6 overflow-hidden">
          <img src={profileData.photoURL || "https://picsum.photos/seed/profile/150/150"} alt="profile" className="w-full h-full object-cover" />
        </div>
        <div className="flex-grow">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold">{profileData.username}</h1>
              {isAdmin && (
                <button 
                    onClick={onEditProfile}
                    className="px-3 py-1 border border-slate-300 rounded-md font-semibold text-sm text-slate-800 hover:bg-slate-100">
                    Modifica Profilo
                </button>
              )}
            </div>
          <div className="flex space-x-6 mt-2 text-sm">
            <div><span className="font-bold">{posts.length}</span> post</div>
            <div><span className="font-bold">{profileData.stats.followers}</span> follower</div>
            <div><span className="font-bold">{profileData.stats.following}</span> seguiti</div>
          </div>
          <p className="text-sm mt-2 font-medium">{profileData.name}</p>
          <p className="text-sm text-slate-600 whitespace-pre-wrap">{profileData.bio}</p>
        </div>
      </header>

      {/* Posts Grid */}
      <div className="grid grid-cols-3 gap-0.5 md:gap-1 p-0.5 md:p-1">
        {posts.map(post => (
          <div 
            key={post.id} 
            className="aspect-square bg-slate-100 cursor-pointer group relative overflow-hidden"
            onClick={() => onEditPost(post)}
          >
            {getThumbnail(post)}
            
            {/* Overlay Icon for Video/Carousel */}
            <div className="absolute top-2 right-2">
                {getMediaIcon(post)}
            </div>

            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
              <p className="text-white text-sm font-bold opacity-0 group-hover:opacity-100 p-2 text-center transition-opacity line-clamp-2">{post.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InstagramPreview;
