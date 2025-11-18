
import React from 'react';
import { Post, ProfileData } from '../../types';

interface PreviewProps {
  posts: Post[];
  profileData: ProfileData;
  onEditPost: (post: Post) => void;
  onEditProfile: () => void;
  isAdmin: boolean;
}

const LinkedInPreview: React.FC<PreviewProps> = ({ posts, profileData, onEditPost, onEditProfile, isAdmin }) => {

  const renderMedia = (post: Post) => {
      const media = post.mediaUrls || (post.image ? [post.image] : []);
      if (media.length === 0) return null;

      if (post.mediaType === 'video') {
           return (
              <div className="w-full bg-black">
                 <div style={{ aspectRatio: (post.aspectRatio || '16/9').replace('/', '/') }} className="w-full relative">
                    <video src={media[0]} controls className="absolute inset-0 w-full h-full object-contain" />
                 </div>
              </div>
           );
      }
      
      // LinkedIn often shows carousels as PDF sliders, we simulate with horizontal scroll
       if (media.length > 1) {
          return (
              <div className="w-full overflow-x-auto flex bg-slate-100 space-x-1 snap-x">
                  {media.map((url, idx) => (
                       <div key={idx} style={{ aspectRatio: (post.aspectRatio || '16/9').replace('/', '/') }} className="w-full flex-shrink-0 relative snap-center">
                           <img src={url} className="absolute inset-0 w-full h-full object-cover" alt="" />
                       </div>
                  ))}
              </div>
          )
      }

      return (
        <div className="w-full bg-slate-100">
            <div style={{ aspectRatio: (post.aspectRatio || '16/9').replace('/', '/') }} className="w-full relative">
                <img src={media[0]} alt="post" className="absolute inset-0 w-full h-full object-cover" />
            </div>
        </div>
      );
  };

  return (
    <div className="bg-slate-100">
      {/* Header Card */}
      <div className="bg-white rounded-b-lg shadow-sm mb-4">
        <div className="h-32 bg-slate-300 relative">
             <img src="https://picsum.photos/seed/li_banner/1000/300" alt="banner" className="w-full h-full object-cover" />
             {isAdmin && (
                <button 
                    onClick={onEditProfile}
                    className="absolute top-4 right-4 px-3 py-1.5 bg-white bg-opacity-80 rounded-md font-semibold text-sm hover:bg-opacity-100">
                    Modifica Profilo
                </button>
             )}
        </div>
        <div className="p-4 relative">
           <div className="w-28 h-28 rounded-full bg-slate-100 -mt-16 border-4 border-white overflow-hidden">
                <img src={profileData.photoURL || "https://picsum.photos/seed/profile/150/150"} alt="profile" className="w-full h-full object-cover" />
           </div>
            <h1 className="text-xl font-bold mt-2">{profileData.name}</h1>
            <p className="text-sm text-slate-600 whitespace-pre-wrap">{profileData.bio}</p>
            <p className="text-xs text-slate-500 mt-1">San Francisco, California · {profileData.stats.connections} collegamenti</p>
        </div>
      </div>
      
      {/* Activity / Posts */}
      <div className="p-4 max-w-2xl mx-auto space-y-4">
         {posts.map(post => (
            <div key={post.id} className="bg-white rounded-lg shadow-sm cursor-pointer border overflow-hidden" onClick={() => onEditPost(post)}>
                <div className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-full bg-slate-200 flex-shrink-0 overflow-hidden">
                            <img src={profileData.photoURL || "https://picsum.photos/seed/profile/150/150"} alt="profile" className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <p className="font-semibold">{profileData.name}</p>
                            <p className="text-xs text-slate-500">{profileData.stats.followers} follower</p>
                            <p className="text-xs text-slate-500">{post.scheduledAt.toLocaleDateString('it-IT', { month: 'short', day: 'numeric' })} · Modificato</p>
                        </div>
                    </div>
                    <p className="mt-3 text-sm">{post.content}</p>
                </div>
                {renderMedia(post)}
            </div>
        ))}
      </div>
    </div>
  );
};

export default LinkedInPreview;
