import React, { useState } from 'react';
import { usePosts } from '../context/PostContext';
import { useProjects } from '../context/ProjectContext';
import { Post, SocialPlatform, PostStatus } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, VideoIcon, CarouselIcon, PinIcon } from './Icons';
import { FacebookIcon, TwitterIcon, InstagramIcon, LinkedInIcon } from './Icons';

interface CalendarViewProps {
  onEditPost: (post: Post) => void;
  filterPlatform: SocialPlatform | 'All';
  filterStatus: PostStatus | 'All';
}

const platformDetails: { [key in SocialPlatform]: { icon: React.FC<{className?: string}>; color: string; textColor: string; borderColor: string } } = {
  [SocialPlatform.Facebook]: { icon: FacebookIcon, color: 'bg-blue-600', textColor: 'text-blue-600', borderColor: 'border-blue-600' },
  [SocialPlatform.Twitter]: { icon: TwitterIcon, color: 'bg-sky-500', textColor: 'text-sky-500', borderColor: 'border-sky-500' },
  [SocialPlatform.Instagram]: { icon: InstagramIcon, color: 'bg-pink-600', textColor: 'text-pink-600', borderColor: 'border-pink-600' },
  [SocialPlatform.LinkedIn]: { icon: LinkedInIcon, color: 'bg-blue-800', textColor: 'text-blue-800', borderColor: 'border-blue-800' },
};

const statusOpacity: { [key in PostStatus]: string } = {
    [PostStatus.Draft]: 'opacity-60',
    [PostStatus.PendingApproval]: 'opacity-100',
    [PostStatus.Approved]: 'opacity-100',
    [PostStatus.Scheduled]: 'opacity-100',
    [PostStatus.Published]: 'opacity-80 grayscale',
    [PostStatus.NeedsRevision]: 'opacity-100 ring-2 ring-red-400',
};

const CalendarView: React.FC<CalendarViewProps> = ({ onEditPost, filterPlatform, filterStatus }) => {
  const { posts, loading, updatePost } = usePosts();
  const { currentUserRole } = useProjects();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [draggedPostId, setDraggedPostId] = useState<string | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  const isAdmin = currentUserRole === 'admin';

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDay = startOfMonth.getDay();
  const daysInMonth = endOfMonth.getDate();
  const weeks = [];
  let day = 1;

  // Filter posts
  const filteredPosts = posts.filter(post => {
      if (filterPlatform !== 'All' && post.platform !== filterPlatform) return false;
      if (filterStatus !== 'All' && post.status !== filterStatus) return false;
      return true;
  });

  // DRAG AND DROP HANDLERS
  const handleDragStart = (e: React.DragEvent, post: Post) => {
    if (!isAdmin || !post.id) return;
    setDraggedPostId(post.id);
    e.dataTransfer.setData('text/plain', post.id);
    e.dataTransfer.effectAllowed = 'move';
    // Make the drag image nicer (optional, browsers handle this differently)
  };

  const handleDragOver = (e: React.DragEvent, dateStr: string) => {
    if (!isAdmin) return;
    e.preventDefault(); 
    setDragOverDate(dateStr);
  };
  
  const handleDragLeave = () => {
      setDragOverDate(null);
  };

  const handleDrop = async (e: React.DragEvent, targetDate: Date) => {
    if (!isAdmin) return;
    e.preventDefault();
    setDragOverDate(null);
    setDraggedPostId(null);

    const postId = e.dataTransfer.getData('text/plain');
    const post = posts.find(p => p.id === postId);
    
    if (post) {
      const newDate = new Date(targetDate);
      newDate.setHours(post.scheduledAt.getHours());
      newDate.setMinutes(post.scheduledAt.getMinutes());
      
      await updatePost({
          ...post,
          scheduledAt: newDate
      });
    }
  };


  for (let i = 0; i < 6; i++) {
    const week = [];
    for (let j = 0; j < 7; j++) {
      if ((i === 0 && j < startDay) || day > daysInMonth) {
        // Empty/Outside days
        week.push(<div key={`${i}-${j}`} className="bg-slate-50/30 min-h-[110px] md:min-h-[140px]"></div>);
      } else {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const dateStr = date.toDateString();
        const isToday = date.toDateString() === new Date().toDateString();
        const isDragOver = dragOverDate === dateStr;
        
        const postsForDay = filteredPosts.filter(p => p.scheduledAt.toDateString() === dateStr);
        
        week.push(
          <div 
            key={`${i}-${j}`} 
            className={`min-h-[110px] md:min-h-[140px] p-2 flex flex-col relative transition-colors duration-200 group ${isDragOver ? 'bg-indigo-50/50 ring-2 ring-inset ring-indigo-300' : 'bg-white hover:bg-slate-50'}`}
            onDragOver={(e) => handleDragOver(e, dateStr)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, date)}
          >
            <div className="flex justify-between items-start mb-2">
                 <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 group-hover:text-slate-800 group-hover:bg-slate-200'}`}>
                  {day}
                </span>
                {isToday && <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Oggi</span>}
            </div>
            
            <div className="flex-1 flex flex-col space-y-2 overflow-y-auto custom-scrollbar">
              {postsForDay.map(post => {
                  const PlatformIcon = platformDetails[post.platform].icon;
                  const isDragging = draggedPostId === post.id;
                  const hasMedia = post.mediaUrls && post.mediaUrls.length > 0;
                  const mediaUrl = hasMedia ? post.mediaUrls[0] : (post.image || null);
                  const isVideo = post.mediaType === 'video';
                  const isCarousel = post.mediaType === 'carousel' || (post.mediaUrls && post.mediaUrls.length > 1);
                  
                  return (
                      <div 
                        key={post.id}
                        draggable={isAdmin}
                        onDragStart={(e) => handleDragStart(e, post)}
                        onClick={() => onEditPost(post)}
                        className={`
                            relative flex items-center p-1.5 rounded-md border shadow-sm hover:shadow-md cursor-pointer transition-all 
                            ${isDragging ? 'opacity-40 scale-95' : 'opacity-100'}
                            ${statusOpacity[post.status]}
                            ${post.isPinned ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-100' : 'bg-white border-slate-100 hover:border-indigo-200'}
                            border-l-[3px] ${platformDetails[post.platform].borderColor.replace('text', 'border')}
                        `}
                        title={`${post.platform} - ${post.status} ${post.isPinned ? '(Fissato)' : ''}`}
                      >
                         {/* Thumbnail Section */}
                         <div className="w-8 h-8 flex-shrink-0 rounded bg-slate-100 relative overflow-hidden mr-2">
                             {mediaUrl ? (
                                 isVideo ? (
                                     <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                                         <VideoIcon className="w-3 h-3 text-white" />
                                     </div>
                                 ) : (
                                    <img src={mediaUrl} className="w-full h-full object-cover" alt="" />
                                 )
                             ) : (
                                <div className="w-full h-full flex items-center justify-center bg-slate-50">
                                    <PlatformIcon className={`h-4 w-4 ${platformDetails[post.platform].textColor}`} />
                                </div>
                             )}
                             {isCarousel && <div className="absolute top-0 right-0 bg-black/50 p-[1px]"><CarouselIcon className="w-2 h-2 text-white"/></div>}
                         </div>

                         {/* Content Section */}
                         <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-1">
                                    <PlatformIcon className={`h-3 w-3 ${platformDetails[post.platform].textColor}`} />
                                    <p className="text-[10px] font-semibold text-slate-500 leading-none">
                                        {post.scheduledAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                                {post.isPinned && (
                                    <PinIcon className="w-3 h-3 text-indigo-600" filled={true} />
                                )}
                            </div>
                            <p className="text-[11px] font-medium text-slate-700 truncate leading-tight mt-0.5">
                                {post.content || <span className="italic text-slate-400">Bozza senza testo</span>}
                            </p>
                         </div>
                      </div>
                  );
              })}
            </div>
          </div>
        );
        day++;
      }
    }
    weeks.push(<div key={i} className="grid grid-cols-7 divide-x divide-slate-100">{week}</div>);
  }

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-slate-200/60 h-full flex flex-col overflow-hidden">
      <div className="flex justify-between items-center p-4 border-b border-slate-100">
        <div className="flex items-center space-x-4">
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 capitalize">
            {currentDate.toLocaleString('it-IT', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex space-x-1 bg-slate-100 rounded-md p-0.5">
                <button onClick={() => changeMonth(-1)} className="p-1.5 rounded hover:bg-white hover:shadow-sm transition-all text-slate-600">
                    <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <button onClick={() => changeMonth(1)} className="p-1.5 rounded hover:bg-white hover:shadow-sm transition-all text-slate-600">
                    <ChevronRightIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
        
        {/* Legend (Optional, simple) */}
        <div className="hidden lg:flex items-center space-x-3 text-xs text-slate-400 font-medium">
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-pink-600 mr-1"></span>IG</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-blue-600 mr-1"></span>FB</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-blue-800 mr-1"></span>LI</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-sky-500 mr-1"></span>X</div>
        </div>
      </div>
      
      <div className="grid grid-cols-7 text-center py-3 bg-slate-50/50 border-b border-slate-100">
        {['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'].map(day => (
            <div key={day} className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{day.charAt(0)}</span>
            </div>
        ))}
      </div>
      
       {loading ? (
        <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">{weeks}</div>
      )}
    </div>
  );
};

export default CalendarView;