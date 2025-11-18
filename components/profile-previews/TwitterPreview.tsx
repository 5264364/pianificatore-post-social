
import React from 'react';
import { Post, ProfileData } from '../../types';
import { CheckCircleIcon } from '../Icons';

interface PreviewProps {
  posts: Post[];
  profileData: ProfileData;
  onEditPost: (post: Post) => void;
  onEditProfile: () => void;
  isAdmin: boolean;
}

const TwitterPreview: React.FC<PreviewProps> = ({ posts, profileData, onEditPost, onEditProfile, isAdmin }) => {

  const renderMedia = (post: Post) => {
      const media = post.mediaUrls || (post.image ? [post.image] : []);
      if (media.length === 0) return null;

      if (post.mediaType === 'video') {
           return (
              <div className="mt-3 rounded-2xl border overflow-hidden bg-black max-w-full">
                 <div style={{ aspectRatio: (post.aspectRatio || '16/9').replace('/', '/') }} className="w-full relative">
                    <video src={media[0]} controls className="absolute inset-0 w-full h-full object-contain" />
                 </div>
              </div>
           );
      }

      // Simple grid for images (just showing first for simplicity in preview, or grid if multiple)
      if (media.length > 1) {
          return (
              <div className="mt-3 rounded-2xl overflow-hidden border grid grid-cols-2 gap-0.5 max-w-full">
                  {media.slice(0, 4).map((url, idx) => (
                       <div key={idx} className="aspect-square relative bg-slate-100">
                           <img src={url} className="absolute inset-0 w-full h-full object-cover" alt="" />
                           {idx === 3 && media.length > 4 && (
                               <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl">
                                   +{media.length - 4}
                               </div>
                           )}
                       </div>
                  ))}
              </div>
          )
      }

      return (
        <div className="mt-3 rounded-2xl border overflow-hidden bg-slate-100 max-w-full">
            <div style={{ aspectRatio: (post.aspectRatio || '16/9').replace('/', '/') }} className="w-full relative">
            <img src={media[0]} alt="post" className="absolute inset-0 w-full h-full object-cover" />
            </div>
        </div>
      );
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <div>
        <div className="h-32 md:h-48 bg-slate-300">
          <img src="https://picsum.photos/seed/banner/1000/400" alt="banner" className="w-full h-full object-cover" />
        </div>
        <div className="p-4">
          <div className="flex justify-between">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-slate-100 -mt-16 md:-mt-20 border-4 border-white overflow-hidden">
               <img src={profileData.photoURL || "https://picsum.photos/seed/profile/150/150"} alt="profile" className="w-full h-full object-cover" />
            </div>
            {isAdmin && (
                <button 
                onClick={onEditProfile}
                className="px-4 py-1.5 h-fit border border-slate-300 rounded-full font-semibold text-sm hover:bg-slate-100">
                Modifica profilo
                </button>
            )}
          </div>
          <div className="mt-2">
            <div className="flex items-center space-x-1">
              <h1 className="text-lg font-extrabold">{profileData.name}</h1>
              <CheckCircleIcon className="h-5 w-5 text-sky-500" />
            </div>
            <p className="text-sm text-slate-500">@{profileData.handle}</p>
            <p className="text-sm mt-2 whitespace-pre-wrap">{profileData.bio}</p>
          </div>
        </div>
      </div>

      {/* Tweets Feed */}
      <div className="border-t">
        {posts.map(post => (
          <div 
            key={post.id} 
            className="p-4 border-b flex space-x-4 cursor-pointer hover:bg-slate-50"
            onClick={() => onEditPost(post)}
          >
            <div className="w-12 h-12 rounded-full bg-slate-200 flex-shrink-0 overflow-hidden">
               <img src={profileData.photoURL || "https://picsum.photos/seed/profile/150/150"} alt="profile" className="w-full h-full object-cover" />
            </div>
            <div className="flex-grow min-w-0">
              <div className="flex items-center space-x-1 text-sm">
                <span className="font-bold">{profileData.name}</span>
                <span className="text-slate-500">@{profileData.handle}</span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-500">{post.scheduledAt.toLocaleDateString('it-IT', { month: 'short', day: 'numeric' })}</span>
              </div>
              <p className="text-sm whitespace-pre-wrap mt-1">{post.content}</p>
              {renderMedia(post)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TwitterPreview;
