
import React from 'react';
import { Post, PostStatus, SocialPlatform, MediaType } from '../types';
import { usePosts } from '../context/PostContext';
import { useProjects } from '../context/ProjectContext';
import {
  FacebookIcon,
  TwitterIcon,
  InstagramIcon,
  LinkedInIcon,
  EditIcon,
  DeleteIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  VideoIcon,
  CarouselIcon,
  DuplicateIcon,
  PinIcon,
  ShareIcon
} from './Icons';

interface PostCardProps {
  post: Post;
  onEdit: (post: Post) => void;
}

const platformDetails: { [key in SocialPlatform]: { icon: React.FC<{className?: string}>; color: string; bg: string } } = {
  [SocialPlatform.Facebook]: { icon: FacebookIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
  [SocialPlatform.Twitter]: { icon: TwitterIcon, color: 'text-sky-500', bg: 'bg-sky-50' },
  [SocialPlatform.Instagram]: { icon: InstagramIcon, color: 'text-pink-600', bg: 'bg-pink-50' },
  [SocialPlatform.LinkedIn]: { icon: LinkedInIcon, color: 'text-blue-800', bg: 'bg-blue-50' },
};

const statusConfig: { [key in PostStatus]: { color: string, bg: string, label: string } } = {
  [PostStatus.Draft]: { color: 'text-slate-600', bg: 'bg-slate-100', label: 'Bozza' },
  [PostStatus.PendingApproval]: { color: 'text-amber-600', bg: 'bg-amber-50', label: 'In Attesa' },
  [PostStatus.Approved]: { color: 'text-green-600', bg: 'bg-green-50', label: 'Approvato' },
  [PostStatus.Scheduled]: { color: 'text-blue-600', bg: 'bg-blue-50', label: 'Pianificato' },
  [PostStatus.Published]: { color: 'text-purple-600', bg: 'bg-purple-50', label: 'Pubblicato' },
  [PostStatus.NeedsRevision]: { color: 'text-red-600', bg: 'bg-red-50', label: 'Da Rivedere' },
};

const PostCard: React.FC<PostCardProps> = ({ post, onEdit }) => {
  const { deletePost, updatePost, duplicatePost } = usePosts();
  const { currentUserRole } = useProjects();
  const PlatformIcon = platformDetails[post.platform].icon;
  const statusStyle = statusConfig[post.status];

  const isAdmin = currentUserRole === 'admin';
  const clientActionsVisible = !isAdmin && post.status === PostStatus.PendingApproval;
  
  const aspectRatioStyle = { aspectRatio: (post.aspectRatio || '1/1').replace('/', '/') };
  const mediaFiles = post.mediaUrls && post.mediaUrls.length > 0 ? post.mediaUrls : (post.image ? [post.image] : []);
  const mediaType: MediaType = post.mediaType || (mediaFiles.length > 1 ? 'carousel' : 'image');

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Sei sicuro di voler eliminare questo post?')) {
      if(post.id) await deletePost(post.id);
    }
  };

  const handleDuplicate = async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (window.confirm('Vuoi duplicare questo post?')) {
          await duplicatePost(post);
      }
  };
  
  const handleTogglePin = async (e: React.MouseEvent) => {
      e.stopPropagation();
      await updatePost({ ...post, isPinned: !post.isPinned });
  };

  const handleApprove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await updatePost({ ...post, status: PostStatus.Approved });
  };
  
  const handleRequestRevision = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await updatePost({ ...post, status: PostStatus.NeedsRevision });
  };

  const handleEditClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onEdit(post);
  };

  const handleOpenLink = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (post.videoUrl) {
          window.open(post.videoUrl, '_blank');
      }
  };
  
  const formattedDate = new Intl.DateTimeFormat('it-IT', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  }).format(post.scheduledAt);

  const renderMedia = () => {
      if (mediaFiles.length === 0) return null;

      if (mediaType === 'video') {
          if (post.videoUrl) {
              // External Link Video
              return (
                  <div style={aspectRatioStyle} className="w-full relative bg-black rounded-lg overflow-hidden shadow-inner group/video cursor-pointer" onClick={handleOpenLink}>
                      <img src={mediaFiles[0]} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover/video:opacity-60 transition-opacity" alt="Video Cover" />
                      <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-white/20 backdrop-blur-sm p-3 rounded-full group-hover/video:scale-110 transition-transform border border-white/40">
                              <VideoIcon className="w-6 h-6 text-white fill-current"/>
                          </div>
                      </div>
                      <div className="absolute bottom-3 left-3 bg-black/70 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm font-bold flex items-center gap-1">
                         <span>LINK</span>
                         <ShareIcon className="w-3 h-3" />
                      </div>
                  </div>
              );
          } else {
               // Direct Upload Video
               return (
                  <div style={aspectRatioStyle} className="w-full relative bg-black rounded-lg overflow-hidden shadow-inner">
                      <video src={mediaFiles[0]} controls className="absolute inset-0 w-full h-full object-contain" />
                      <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm p-1.5 rounded-full text-white"><VideoIcon className="w-4 h-4"/></div>
                  </div>
              );
          }
      }

      if (mediaType === 'carousel') {
           return (
               <div className="w-full relative group rounded-lg overflow-hidden shadow-sm">
                   <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar" style={{ scrollbarWidth: 'none' }}>
                       {mediaFiles.map((url, idx) => (
                           <div key={idx} style={aspectRatioStyle} className="w-full flex-shrink-0 snap-center relative border-r border-white/10 last:border-0 bg-slate-100">
                               <img src={url} alt={`slide-${idx}`} className="absolute inset-0 w-full h-full object-cover" />
                           </div>
                       ))}
                   </div>
                   <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full text-white flex items-center space-x-1 text-xs">
                       <CarouselIcon className="w-3 h-3"/>
                       <span className="font-bold">{mediaFiles.length}</span>
                   </div>
                   <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-1.5 pointer-events-none">
                       {mediaFiles.map((_, idx) => (
                           <div key={idx} className={`w-1.5 h-1.5 rounded-full shadow-sm ${idx === 0 ? 'bg-white scale-110' : 'bg-white/60'}`}></div>
                       ))}
                   </div>
               </div>
           );
      }

      return (
          <div style={aspectRatioStyle} className="w-full relative mx-auto rounded-lg overflow-hidden shadow-sm bg-slate-100">
             <img src={mediaFiles[0]} alt="Post content" className="absolute inset-0 w-full h-full object-cover" />
          </div>
      );
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border transition-all duration-200 group w-full overflow-hidden relative ${post.isPinned ? 'border-indigo-200 ring-1 ring-indigo-100 bg-indigo-50/10' : 'border-slate-200 hover:shadow-lg hover:border-indigo-100'}`}>
      {/* Pinned Badge */}
      {post.isPinned && (
          <div className="absolute top-0 right-0 p-2 z-10">
              <PinIcon className="w-5 h-5 text-indigo-600 drop-shadow-sm" filled={true} />
          </div>
      )}
    
      <div className="p-5 cursor-pointer" onClick={() => onEdit(post)}>
        {/* Header */}
        <div className="flex justify-between items-start mb-4 pr-6">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${platformDetails[post.platform].bg}`}>
                <PlatformIcon className={`h-5 w-5 ${platformDetails[post.platform].color}`} />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">{post.platform}</p>
              <p className="text-xs text-slate-500 font-medium">{formattedDate}</p>
            </div>
          </div>
          <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-full ${statusStyle.bg} ${statusStyle.color}`}>
            {statusStyle.label}
          </span>
        </div>
        
        {/* Media Content */}
        {mediaFiles.length > 0 && (
            <div className="mb-4 cursor-pointer" onClick={(e) => {
                if ((e.target as HTMLElement).tagName !== 'VIDEO') onEdit(post);
            }}>
                {renderMedia()}
            </div>
        )}

        {/* Text Content */}
        <p className="text-slate-600 text-sm whitespace-pre-wrap line-clamp-3 leading-relaxed">
            {post.content || <span className="text-slate-400 italic">Nessun testo...</span>}
        </p>
        
        {post.videoUrl && (
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center text-indigo-600 hover:text-indigo-800 text-xs font-bold cursor-pointer" onClick={handleOpenLink}>
                 <VideoIcon className="w-4 h-4 mr-1.5" />
                 <span className="truncate max-w-[200px]">{post.videoUrl}</span>
                 <span className="ml-auto text-[10px] uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded">Video Link</span>
            </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className={`px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center ${clientActionsVisible ? '' : 'opacity-0 group-hover:opacity-100'} transition-opacity duration-200`}>
        {/* Left-aligned Actions (Approval) */}
        <div>
          {post.status === PostStatus.PendingApproval && isAdmin && (
            <button 
              onClick={handleApprove}
              className="flex items-center space-x-1 px-3 py-1.5 text-xs font-bold text-green-700 bg-green-100 rounded-md hover:bg-green-200 transition-colors"
            >
              <CheckCircleIcon className="h-4 w-4" />
              <span>Approva</span>
            </button>
          )}

          {clientActionsVisible && (
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleRequestRevision}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-bold text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition-colors"
              >
                <ExclamationCircleIcon className="h-4 w-4" />
                <span>Da Rivedere</span>
              </button>
              <button 
                onClick={handleApprove}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-bold text-green-700 bg-green-100 rounded-md hover:bg-green-200 transition-colors"
              >
                <CheckCircleIcon className="h-4 w-4" />
                <span>Approva</span>
              </button>
            </div>
          )}
        </div>
        
        {/* Right-aligned Actions (Management) */}
        <div className="flex items-center space-x-2">
          {isAdmin && (
              <>
                   <button 
                      onClick={handleTogglePin}
                      className={`p-2 rounded-full transition-colors ${post.isPinned ? 'text-indigo-600 bg-indigo-100 hover:bg-indigo-200' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                      title={post.isPinned ? "Rimuovi pin" : "Fissa in alto"}
                  >
                      <PinIcon className="h-4 w-4" filled={post.isPinned} />
                  </button>

                  <button 
                      onClick={handleDuplicate}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                      title="Duplica"
                  >
                      <DuplicateIcon className="h-4 w-4" />
                  </button>
              </>
          )}

          <button 
            onClick={handleEditClick}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-full transition-colors"
            title="Modifica"
          >
            <EditIcon className="h-4 w-4" />
          </button>
          
          {isAdmin && (
              <button 
                  onClick={handleDelete}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Elimina"
              >
                  <DeleteIcon className="h-4 w-4" />
              </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostCard;
