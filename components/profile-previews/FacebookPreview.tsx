
import React from 'react';
import { Post, ProfileData } from '../../types';

interface PreviewProps {
  posts: Post[];
  profileData: ProfileData;
  onEditPost: (post: Post) => void;
  onEditProfile: () => void;
  isAdmin: boolean;
}

const FacebookPreview: React.FC<PreviewProps> = ({ posts, profileData, onEditPost, onEditProfile, isAdmin }) => {
  
  const renderMedia = (post: Post) => {
      const media = post.mediaUrls || (post.image ? [post.image] : []);
      if (media.length === 0) return null;

      if (post.mediaType === 'video') {
           return (
              <div className="w-full bg-black">
                 <div style={{ aspectRatio: (post.aspectRatio || '4/5').replace('/', '/') }} className="w-full relative">
                    <video src={media[0]} controls className="absolute inset-0 w-full h-full object-contain" />
                 </div>
              </div>
           );
      }
      
      // Carousel logic for FB (often just shows scroll or grid, lets do horizontal scroll for ease)
       if (media.length > 1) {
          return (
              <div className="w-full overflow-x-auto flex bg-slate-100 space-x-1 snap-x">
                  {media.map((url, idx) => (
                       <div key={idx} style={{ aspectRatio: (post.aspectRatio || '4/5').replace('/', '/') }} className="w-full flex-shrink-0 relative snap-center">
                           <img src={url} className="absolute inset-0 w-full h-full object-cover" alt="" />
                       </div>
                  ))}
              </div>
          )
      }

      return (
        <div className="w-full bg-slate-100">
            <div style={{ aspectRatio: (post.aspectRatio || '4/5').replace('/', '/') }} className="w-full relative">
                <img src={media[0]} alt="post" className="absolute inset-0 w-full h-full object-cover" />
            </div>
        </div>
      );
  };

  return (
    <div className="bg-slate-100">
       {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="h-48 md:h-64 bg-slate-300 rounded-b-lg relative">
           <img src="https://picsum.photos/seed/fb_banner/1200/400" alt="banner" className="w-full h-full object-cover rounded-b-lg" />
           <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-32 h-32 md:w-40 md:h-40 rounded-full bg-slate-100 border-4 border-white overflow-hidden">
               <img src={profileData.photoURL || "https://picsum.photos/seed/profile/150/150"} alt="profile" className="w-full h-full object-cover" />
            </div>
            {isAdmin && (
                <button 
                onClick={onEditProfile}
                className="absolute bottom-4 right-4 px-3 py-1.5 bg-slate-100 rounded-md font-semibold text-sm hover:bg-slate-200">
                Modifica Profilo
                </button>
            )}
        </div>
        <div className="pt-14 pb-4 text-center">
            <h1 className="text-2xl font-bold">{profileData.name}</h1>
            <p className="text-sm text-slate-500">{profileData.stats.friends} amici</p>
        </div>
      </div>

       {/* Posts Feed */}
       <div className="p-4 space-y-4 max-w-xl mx-auto">
        {posts.map(post => (
            <div key={post.id} className="bg-white rounded-lg shadow-sm cursor-pointer overflow-hidden" onClick={() => onEditPost(post)}>
                <div className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                             <img src={profileData.photoURL || "https://picsum.photos/seed/profile/150/150"} alt="profile" className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <p className="font-semibold">{profileData.name}</p>
                            <p className="text-xs text-slate-500">{post.scheduledAt.toLocaleString('it-IT', { month: 'long', day: 'numeric' })} alle {post.scheduledAt.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit'})}</p>
                        </div>
                    </div>
                    <p className="mt-4 text-sm">{post.content}</p>
                </div>
                {renderMedia(post)}
            </div>
        ))}
       </div>
    </div>
  );
};

export default FacebookPreview;
