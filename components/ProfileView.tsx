import React, { useState } from 'react';
import { Post, SocialPlatform, ProfileData } from '../types';
import { usePosts } from '../context/PostContext';
import { useProjects } from '../context/ProjectContext';
import { useProfiles } from '../context/ProfileContext';
import InstagramPreview from './profile-previews/InstagramPreview';
import TwitterPreview from './profile-previews/TwitterPreview';
import FacebookPreview from './profile-previews/FacebookPreview';
import LinkedInPreview from './profile-previews/LinkedInPreview';
import ProfileEditorModal from './ProfileEditorModal';
import { FacebookIcon, TwitterIcon, InstagramIcon, LinkedInIcon } from './Icons';

interface ProfileViewProps {
  onEditPost: (post: Post) => void;
}

const platforms = [
  SocialPlatform.Instagram,
  SocialPlatform.Twitter,
  SocialPlatform.Facebook,
  SocialPlatform.LinkedIn,
];

const platformIcons: { [key in SocialPlatform]: React.FC<{className?: string}> } = {
    [SocialPlatform.Facebook]: FacebookIcon,
    [SocialPlatform.Twitter]: TwitterIcon,
    [SocialPlatform.Instagram]: InstagramIcon,
    [SocialPlatform.LinkedIn]: LinkedInIcon,
};

const ProfileView: React.FC<ProfileViewProps> = ({ onEditPost }) => {
  const { posts, loading: postsLoading } = usePosts();
  const { profiles, loading: profilesLoading, updateProfile } = useProfiles();
  const { currentUserRole } = useProjects();
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>(SocialPlatform.Instagram);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const isAdmin = currentUserRole === 'admin';

  const filteredPosts = posts
    .filter(p => p.platform === selectedPlatform)
    .sort((a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime());

  const handleOpenEditor = () => {
      if(isAdmin) setIsEditorOpen(true);
  }
  const handleCloseEditor = () => setIsEditorOpen(false);

  const handleSaveProfile = async (data: Partial<ProfileData>) => {
    await updateProfile(selectedPlatform, data);
    handleCloseEditor();
  };

  const renderPreview = () => {
    if (postsLoading || profilesLoading) {
      return <div className="text-center p-12 text-slate-500">Caricamento profilo...</div>;
    }
    
    const profileData = profiles[selectedPlatform];
    if (!profileData) {
        return <div className="text-center p-12 text-slate-500">Dati del profilo non trovati.</div>;
    }

    const previewProps = {
        posts: filteredPosts,
        profileData,
        onEditPost,
        onEditProfile: handleOpenEditor,
        isAdmin,
    };

    switch (selectedPlatform) {
      case SocialPlatform.Instagram:
        return <InstagramPreview {...previewProps} />;
      case SocialPlatform.Twitter:
        return <TwitterPreview {...previewProps} />;
      case SocialPlatform.Facebook:
        return <FacebookPreview {...previewProps} />;
      case SocialPlatform.LinkedIn:
        return <LinkedInPreview {...previewProps} />;
      default:
        return <div className="text-center p-8">Seleziona una piattaforma per vedere l'anteprima.</div>;
    }
  };
  
  const baseTabClass = "flex-1 md:flex-none md:flex-grow-0 flex items-center justify-center space-x-2 px-4 py-3 font-semibold text-sm transition-colors duration-200 focus:outline-none";
  const activeTabClass = "border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50";
  const inactiveTabClass = "text-slate-500 hover:bg-slate-100 hover:text-slate-700";

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-t-lg shadow-md flex justify-center md:justify-start border-b border-slate-200 overflow-x-auto">
        {platforms.map(platform => {
          const Icon = platformIcons[platform];
          return (
            <button
              key={platform}
              onClick={() => setSelectedPlatform(platform)}
              className={`${baseTabClass} ${selectedPlatform === platform ? activeTabClass : inactiveTabClass}`}
            >
              <Icon className="h-5 w-5"/>
              <span>{platform}</span>
            </button>
          )
        })}
      </div>
      <div className="bg-white rounded-b-lg shadow-md">
        {renderPreview()}
      </div>
      {isEditorOpen && profiles[selectedPlatform] && (
        <ProfileEditorModal 
            platform={selectedPlatform}
            profileData={profiles[selectedPlatform]!}
            onClose={handleCloseEditor}
            onSave={handleSaveProfile}
        />
      )}
    </div>
  );
};

export default ProfileView;