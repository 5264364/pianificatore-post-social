
import React, { useState, useEffect } from 'react';
import { ProfileData, SocialPlatform } from '../types';
import { CloseIcon, UploadIcon, UserIcon } from './Icons';

interface ProfileEditorModalProps {
  platform: SocialPlatform;
  profileData: ProfileData;
  onClose: () => void;
  onSave: (data: Partial<ProfileData>) => void;
}

const ProfileEditorModal: React.FC<ProfileEditorModalProps> = ({ platform, profileData, onClose, onSave }) => {
  const [formData, setFormData] = useState(profileData);

  useEffect(() => {
    setFormData(profileData);
  }, [profileData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleStatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
        ...prev, 
        stats: {
            ...prev.stats,
            [name]: value
        }
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          const reader = new FileReader();
          reader.onloadend = () => {
              setFormData(prev => ({ ...prev, photoURL: reader.result as string }));
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const renderPlatformFields = () => {
    switch (platform) {
      case SocialPlatform.Twitter:
        return (
          <InputField label="Handle" name="handle" value={formData.handle || ''} onChange={handleChange} placeholder="@tuo_handle" />
        );
      case SocialPlatform.Instagram:
        return (
          <>
            <InputField label="Follower" name="followers" value={formData.stats.followers || ''} onChange={handleStatChange} />
            <InputField label="Seguiti" name="following" value={formData.stats.following || ''} onChange={handleStatChange} />
          </>
        );
      case SocialPlatform.Facebook:
        return <InputField label="Amici" name="friends" value={formData.stats.friends || ''} onChange={handleStatChange} />;
      case SocialPlatform.LinkedIn:
        return (
             <>
                <InputField label="Collegamenti" name="connections" value={formData.stats.connections || ''} onChange={handleStatChange} />
                <InputField label="Follower" name="followers" value={formData.stats.followers || ''} onChange={handleStatChange} />
             </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Modifica Profilo {platform}</h2>
          <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Image Uploader */}
          <div className="flex flex-col items-center justify-center mb-6">
              <label className="relative group cursor-pointer">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-100 bg-slate-200 shadow-md">
                      {formData.photoURL ? (
                          <img src={formData.photoURL} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <UserIcon className="w-10 h-10" />
                          </div>
                      )}
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 rounded-full flex items-center justify-center transition-all">
                      <UploadIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100" />
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
              <span className="text-xs text-slate-500 mt-2">Clicca per cambiare foto</span>
          </div>

          <InputField label="Nome Visualizzato" name="name" value={formData.name} onChange={handleChange} placeholder="Il tuo nome o quello dell'azienda" />
          {platform === SocialPlatform.Instagram && 
            <InputField label="Username" name="username" value={formData.username} onChange={handleChange} placeholder="il_tuo_username"/>
          }
          <TextAreaField label="Bio" name="bio" value={formData.bio} onChange={handleChange} rows={4} />
          <div className="grid grid-cols-2 gap-4">
            {renderPlatformFields()}
          </div>
        </form>

        <div className="p-4 bg-slate-50 border-t flex justify-end">
          <button type="submit" onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-md shadow-sm hover:bg-indigo-700">
            Salva Modifiche
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper components for form fields
const InputField: React.FC<{label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, placeholder?: string}> = ({ label, name, value, onChange, placeholder }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <input
        type="text"
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
    </div>
);

const TextAreaField: React.FC<{label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void, rows?: number}> = ({ label, name, value, onChange, rows }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        className="block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
    </div>
);


export default ProfileEditorModal;
