import React, { useState, useEffect } from 'react';
import { Post, PostStatus, SocialPlatform, AspectRatio, MediaType } from '../types';
import { usePosts } from '../context/PostContext';
import { useProjects } from '../context/ProjectContext';
import { simulatePostReaction, SimulationResult } from '../services/geminiService';
import {
  CloseIcon, ImagePlusIcon, VideoIcon, CarouselIcon,
  FacebookIcon, TwitterIcon, InstagramIcon, LinkedInIcon,
  SparklesIcon, UploadIcon, PinIcon, DeleteIcon
} from './Icons';
import Comments from './Comments';
import { storage } from '../firebaseConfig';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface PostComposerProps {
  post: Post | null;
  onClose: () => void;
  onOpenSettings: () => void;
}

const platformOptions = Object.values(SocialPlatform);
const statusOptions = Object.values(PostStatus);

const platformIcons: { [key in SocialPlatform]: React.FC<{className?: string}> } = {
    [SocialPlatform.Facebook]: FacebookIcon,
    [SocialPlatform.Twitter]: TwitterIcon,
    [SocialPlatform.Instagram]: InstagramIcon,
    [SocialPlatform.LinkedIn]: LinkedInIcon,
};

const aspectRatioOptions: { label: string; value: AspectRatio; iconClass: string }[] = [
    { label: 'Quadrato (1:1)', value: '1/1', iconClass: 'w-6 h-6 border-2 border-current rounded-sm' },
    { label: 'Ritratto (4:5)', value: '4/5', iconClass: 'w-5 h-7 border-2 border-current rounded-sm' },
    { label: 'Paesaggio (16:9)', value: '16/9', iconClass: 'w-8 h-5 border-2 border-current rounded-sm' },
    { label: 'Storia (9:16)', value: '9/16', iconClass: 'w-5 h-9 border-2 border-current rounded-sm' },
];

const PostComposer: React.FC<PostComposerProps> = ({ post, onClose, onOpenSettings }) => {
  const { addPost, updatePost, deletePost } = usePosts();
  const { currentUserRole, selectedProjectId } = useProjects();
  
  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState<SocialPlatform>(SocialPlatform.Instagram);
  const [scheduledAt, setScheduledAt] = useState('');
  const [status, setStatus] = useState<PostStatus>(PostStatus.Draft);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1/1');
  const [isPinned, setIsPinned] = useState(false);
  
  // Media handling
  const [mediaType, setMediaType] = useState<MediaType>('image');
  const [mediaFiles, setMediaFiles] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  
  // Video specific
  const [videoSource, setVideoSource] = useState<'file' | 'link'>('file');
  const [externalVideoUrl, setExternalVideoUrl] = useState('');

  // AI Simulation State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAdmin = currentUserRole === 'admin';
  const isEditing = !!post;

  useEffect(() => {
    if (post) {
      setContent(post.content);
      setPlatform(post.platform);
      const d = post.scheduledAt;
      if (d instanceof Date && !isNaN(d.getTime())) {
        const dateString = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        setScheduledAt(dateString);
      }
      
      setStatus(post.status);
      setAspectRatio(post.aspectRatio || '1/1');
      setIsPinned(post.isPinned || false);
      
      setMediaType(post.mediaType || 'image');
      
      if (post.videoUrl) {
          setVideoSource('link');
          setExternalVideoUrl(post.videoUrl);
          // In this case, mediaUrls contains the thumbnail
          setMediaFiles(post.mediaUrls || []); 
      } else {
          setVideoSource('file');
           // Compatibilità con vecchi post che avevano solo campo 'image'
          if (post.mediaUrls && post.mediaUrls.length > 0) {
              setMediaFiles(post.mediaUrls);
          } else if (post.image) {
              setMediaFiles([post.image]);
          } else {
              setMediaFiles([]);
          }
      }

    } else {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        setScheduledAt(now.toISOString().slice(0, 16));
        setIsPinned(false);
    }
  }, [post]);

  useEffect(() => {
      if (!isEditing) {
          if (platform === SocialPlatform.Instagram) setAspectRatio('4/5');
          else if (platform === SocialPlatform.Twitter) setAspectRatio('16/9');
          else if (platform === SocialPlatform.LinkedIn) setAspectRatio('16/9');
          else setAspectRatio('1/1');
      }
  }, [platform, isEditing]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !selectedProjectId) return;
    
    const files = Array.from(e.target.files) as File[];
    setIsUploading(true);

    try {
        const uploadedUrls: string[] = [];
        for (const file of files) {
            // Creare un riferimento univoco per il file in Firebase Storage
            const storageRef = ref(storage, `projects/${selectedProjectId}/media/${Date.now()}-${file.name}`);
            
            // Caricare il file
            const uploadTask = await uploadBytes(storageRef, file);
            
            // Ottenere l'URL di download
            const downloadURL = await getDownloadURL(uploadTask.ref);
            uploadedUrls.push(downloadURL);
        }

        if (mediaType === 'carousel') {
            setMediaFiles(prev => [...prev, ...uploadedUrls]);
        } else {
            setMediaFiles(uploadedUrls);
        }

    } catch (error) {
        console.error("Errore durante il caricamento su Firebase Storage:", error);
        alert("Si è verificato un errore durante il caricamento dei file. Riprova.");
    } finally {
        setIsUploading(false);
    }
  };
  
  const removeMedia = (index: number) => {
      // Nota: questo rimuove solo il riferimento dal composer. La pulizia effettiva
      // dallo storage avverrà quando il post viene salvato o se l'utente annulla.
      // Per semplicità, la pulizia dei file non salvati non è implementata.
      setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSimulation = async () => {
      if (!isAdmin) {
          const localKey = localStorage.getItem('gemini_api_key');
          if (!localKey) {
              const confirmSettings = window.confirm(
                  "Questa funzione richiede l'uso dell'Intelligenza Artificiale.\n\n" +
                  "Per utilizzarla come Cliente, inserisci la tua API Key gratuita di Google Gemini nelle impostazioni.\n\n" +
                  "Vuoi aprire le impostazioni ora?"
              );
              if (confirmSettings) {
                  onOpenSettings();
              }
              return;
          }
      }

      if (!content && mediaFiles.length === 0) {
          alert("Il post deve avere del testo o un'immagine per essere analizzato.");
          return;
      }
      setIsSimulating(true);
      setSimulationResult(null);
      setAiError(null);
      try {
          // Nota: la simulazione con URL pubblici è più complessa. Per ora, inviamo solo il testo.
          // Per inviare immagini, dovremmo scaricarle e convertirle in base64, il che è inefficiente qui.
          // La simulazione ora si baserà primariamente sul testo per post con immagini.
          const result = await simulatePostReaction(platform, content); 
          setSimulationResult(result);
      } catch (e: any) {
          console.error(e);
          setAiError(e.message || "Errore durante la simulazione.");
      } finally {
          setIsSimulating(false);
      }
  };

  const handleDelete = async () => {
      if (!post?.id) return;
      if (window.confirm("Sei sicuro di voler eliminare questo post definitivamente?")) {
          try {
              await deletePost(post.id);
              onClose();
          } catch (error) {
              console.error("Errore cancellazione:", error);
              alert("Impossibile cancellare il post.");
          }
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    
    if ((!content.trim() && mediaFiles.length === 0) || !scheduledAt) {
        alert("Per pianificare un post, inserisci del testo O carica un'immagine/video, e seleziona una data.");
        return;
    }
    
    const dateObj = new Date(scheduledAt);
    if (isNaN(dateObj.getTime())) {
        alert("La data selezionata non è valida.");
        return;
    }

    if (mediaType === 'video' && videoSource === 'link' && !externalVideoUrl.trim()) {
        alert("Hai selezionato 'Link Esterno' ma non hai inserito un URL.");
        return;
    }

    setIsSubmitting(true);

    const postData: Omit<Post, 'id' | 'createdAt'> = {
        content,
        platform,
        scheduledAt: dateObj,
        status,
        mediaUrls: mediaFiles,
        mediaType,
        aspectRatio,
        videoUrl: (mediaType === 'video' && videoSource === 'link') ? externalVideoUrl : undefined,
        isPinned: isPinned || false,
    };
    
    try {
        if (post && post.id) {
            await updatePost({ ...post, ...postData });
        } else {
            await addPost(postData);
        }
        onClose();
    } catch (error: any) {
        console.error("Errore durante il salvataggio:", error);
        alert(`Si è verificato un errore durante il salvataggio: ${error.message}`);
    } finally {
        setIsSubmitting(false);
    }
  };

  const title = isEditing ? (isAdmin ? 'Modifica Post' : 'Dettagli Post') : 'Crea Post';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 md:p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col">
        <div className="p-4 border-b flex justify-between items-center flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-800">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {/* Unified scrolling container for mobile, independent for desktop */}
            <div className="flex-1 overflow-y-auto custom-scrollbar md:hidden">
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* All form content duplicated here for mobile layout */}
                    <ComposerFormContent
                        platform={platform} setPlatform={setPlatform} isAdmin={isAdmin}
                        content={content} setContent={setContent}
                        mediaType={mediaType} setMediaType={setMediaType} handleFileUpload={handleFileUpload} isUploading={isUploading}
                        videoSource={videoSource} setVideoSource={setVideoSource} externalVideoUrl={externalVideoUrl} setExternalVideoUrl={setExternalVideoUrl}
                        aspectRatio={aspectRatio} setAspectRatio={setAspectRatio} mediaFiles={mediaFiles} setMediaFiles={setMediaFiles} removeMedia={removeMedia}
                        scheduledAt={scheduledAt} setScheduledAt={setScheduledAt}
                        status={status} setStatus={setStatus}
                        isPinned={isPinned} setIsPinned={setIsPinned}
                    />
                </form>
                 <div className="w-full border-t md:border-t-0 md:border-l bg-slate-50 flex flex-col">
                    <AiAndCommentsPanel 
                        isAdmin={isAdmin} onOpenSettings={onOpenSettings} content={content} mediaFiles={mediaFiles} platform={platform}
                        handleSimulation={handleSimulation} isSimulating={isSimulating} aiError={aiError} simulationResult={simulationResult} setSimulationResult={setSimulationResult}
                        isEditing={isEditing} post={post}
                    />
                </div>
            </div>

            {/* Desktop: Left Column (Form) */}
            <form onSubmit={handleSubmit} className="hidden md:block flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar">
                 <ComposerFormContent
                    platform={platform} setPlatform={setPlatform} isAdmin={isAdmin}
                    content={content} setContent={setContent}
                    mediaType={mediaType} setMediaType={setMediaType} handleFileUpload={handleFileUpload} isUploading={isUploading}
                    videoSource={videoSource} setVideoSource={setVideoSource} externalVideoUrl={externalVideoUrl} setExternalVideoUrl={setExternalVideoUrl}
                    aspectRatio={aspectRatio} setAspectRatio={setAspectRatio} mediaFiles={mediaFiles} setMediaFiles={setMediaFiles} removeMedia={removeMedia}
                    scheduledAt={scheduledAt} setScheduledAt={setScheduledAt}
                    status={status} setStatus={setStatus}
                    isPinned={isPinned} setIsPinned={setIsPinned}
                />
            </form>

            {/* Desktop: Right Column (AI & Comments) */}
            <div className="hidden md:flex w-full md:w-[400px] border-t md:border-t-0 md:border-l bg-slate-50 flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <AiAndCommentsPanel 
                        isAdmin={isAdmin} onOpenSettings={onOpenSettings} content={content} mediaFiles={mediaFiles} platform={platform}
                        handleSimulation={handleSimulation} isSimulating={isSimulating} aiError={aiError} simulationResult={simulationResult} setSimulationResult={setSimulationResult}
                        isEditing={isEditing} post={post}
                    />
                </div>
            </div>
        </div>

        {isAdmin && (
            <div className="p-4 bg-slate-50 border-t flex justify-between items-center flex-shrink-0">
                {isEditing ? (
                     <button 
                        type="button" 
                        onClick={handleDelete} 
                        className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors font-medium text-sm"
                        title="Elimina questo post"
                    >
                        <DeleteIcon className="h-5 w-5" />
                        <span className="hidden sm:inline">Elimina</span>
                    </button>
                ) : (
                    <div></div> // Spacer
                )}

                <button 
                    type="submit" 
                    onClick={handleSubmit} 
                    disabled={isSubmitting || isUploading}
                    className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all flex items-center space-x-2"
                >
                    {isSubmitting ? (
                        <span>Salvataggio...</span>
                    ) : (
                        <span>{isEditing ? 'Salva Modifiche' : 'Pianifica Post'}</span>
                    )}
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

// Helper component for the form content to avoid duplication
const ComposerFormContent = (props: any) => {
    const { platform, setPlatform, isAdmin, content, setContent, mediaType, setMediaType, handleFileUpload, isUploading, videoSource, setVideoSource, externalVideoUrl, setExternalVideoUrl, aspectRatio, setAspectRatio, mediaFiles, setMediaFiles, removeMedia, scheduledAt, setScheduledAt, status, setStatus, isPinned, setIsPinned } = props;
    return (
        <>
            {/* Platform Selector */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Piattaforma</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {platformOptions.map(p => {
                    const Icon = platformIcons[p];
                    return (
                        <button type="button" key={p} onClick={() => setPlatform(p)} disabled={!isAdmin} className={`flex items-center justify-center space-x-2 p-3 rounded-lg border-2 transition-all ${platform === p ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'} ${!isAdmin ? 'cursor-not-allowed' : ''}`}>
                            <Icon className={`h-5 w-5 ${platform === p ? 'text-indigo-600' : 'text-slate-500'}`}/>
                            <span className={`font-semibold ${platform === p ? 'text-indigo-600' : 'text-slate-700'}`}>{p}</span>
                        </button>
                    )
                })}
                </div>
            </div>
            {/* Content & Media */}
            <div className="space-y-4">
                    <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={isAdmin ? 'A cosa stai pensando? Scrivi qui...' : 'Contenuto del post...'}
                    rows={4}
                    readOnly={!isAdmin}
                    className={`block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-3 ${!isAdmin ? 'bg-slate-50' : ''}`}
                    />
                    
                    {isAdmin && (
                    <div className="flex space-x-4 border-b pb-4">
                        <label className={`cursor-pointer flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${mediaType === 'image' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}>
                            <ImagePlusIcon className="w-5 h-5" />
                            <span className="text-sm font-medium">Foto</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => { setMediaType('image'); handleFileUpload(e); }} disabled={isUploading} />
                        </label>
                        
                            <button 
                            type="button" 
                            onClick={() => {
                                setMediaType('video');
                            }} 
                            className={`cursor-pointer flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${mediaType === 'video' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
                        >
                            <VideoIcon className="w-5 h-5" />
                            <span className="text-sm font-medium">Video</span>
                        </button>

                        <label className={`cursor-pointer flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${mediaType === 'carousel' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}>
                            <CarouselIcon className="w-5 h-5" />
                            <span className="text-sm font-medium">Carosello</span>
                            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { setMediaType('carousel'); handleFileUpload(e); }} disabled={isUploading} />
                        </label>
                    </div>
                    )}
            </div>
            {/* Video Settings Sub-panel */}
            {mediaType === 'video' && isAdmin && (
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <div className="flex space-x-4 mb-4">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="videoSource" checked={videoSource === 'file'} onChange={() => { setVideoSource('file'); setMediaFiles([]); }} className="text-indigo-600 focus:ring-indigo-500" />
                                <span className="text-sm font-medium text-slate-700">Carica File</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="videoSource" checked={videoSource === 'link'} onChange={() => { setVideoSource('link'); setMediaFiles([]); }} className="text-indigo-600 focus:ring-indigo-500" />
                                <span className="text-sm font-medium text-slate-700">Link Esterno</span>
                            </label>
                        </div>

                        {videoSource === 'file' ? (
                            <div className="flex items-center justify-center w-full">
                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-slate-50">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <VideoIcon className="w-8 h-8 text-slate-400 mb-2" />
                                    <p className="text-sm text-slate-500"><span className="font-semibold">Clicca per caricare</span> o trascina</p>
                                    <p className="text-xs text-slate-400">MP4, WebM</p>
                                </div>
                                <input type="file" accept="video/*" className="hidden" onChange={handleFileUpload} />
                            </label>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Link Video</label>
                                <input 
                                    type="url" 
                                    placeholder="https://youtube.com/..." 
                                    value={externalVideoUrl}
                                    onChange={(e) => setExternalVideoUrl(e.target.value)}
                                    className="block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Immagine di Copertina</label>
                                    <label className="flex items-center justify-center w-full p-3 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-colors">
                                        <UploadIcon className="w-5 h-5 mr-2" />
                                        <span className="text-sm font-medium">Carica Copertina</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                                    </label>
                                </div>
                            </div>
                        )}
                </div>
            )}
            {/* Media Preview Area */}
            <div>
                {/* Aspect Ratio Selector */}
                {isAdmin && (
                    <div className="flex space-x-2 overflow-x-auto pb-2 mb-2">
                        {aspectRatioOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => setAspectRatio(option.value)}
                                className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-colors min-w-[80px] ${aspectRatio === option.value ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                            >
                                <div className={`${option.iconClass} mb-1`} />
                                <span className="text-xs font-medium">{option.label}</span>
                            </button>
                        ))}
                    </div>
                )}

                {isUploading && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 flex items-center justify-center mb-2 animate-pulse">
                        <span className="text-indigo-700 font-medium text-sm">Caricamento in corso...</span>
                    </div>
                )}

                {mediaFiles.length > 0 ? (
                    <div className="bg-slate-100 rounded-lg border border-slate-200 p-2">
                        {mediaType === 'video' ? (
                            videoSource === 'file' ? (
                                <div className="relative w-full max-h-64 flex items-center justify-center bg-black rounded overflow-hidden">
                                    <video src={mediaFiles[0]} controls className="max-h-64 max-w-full" />
                                    {isAdmin && <button type="button" onClick={() => setMediaFiles([])} className="absolute top-2 right-2 bg-white/80 hover:bg-white text-slate-800 rounded-full p-1"><CloseIcon className="w-4 h-4"/></button>}
                                </div>
                            ) : (
                                <div className="relative w-full flex items-center justify-center bg-black rounded overflow-hidden">
                                        <div style={{ aspectRatio: aspectRatio.replace('/', '/') }} className="relative w-full">
                                        <img src={mediaFiles[0]} className="absolute inset-0 w-full h-full object-cover opacity-70" alt="Video Cover" />
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full">
                                                <VideoIcon className="w-8 h-8 text-white" />
                                            </div>
                                        </div>
                                        </div>
                                        {isAdmin && <button type="button" onClick={() => setMediaFiles([])} className="absolute top-2 right-2 bg-white/80 hover:bg-white text-slate-800 rounded-full p-1 z-10"><CloseIcon className="w-4 h-4"/></button>}
                                </div>
                            )
                        ) : (
                            <div className={`grid gap-2 ${mediaFiles.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                {mediaFiles.map((src: string, index: number) => (
                                    <div key={index} className="relative group">
                                            <div style={{ aspectRatio: aspectRatio.replace('/', '/') }} className="relative bg-slate-200 rounded overflow-hidden">
                                            <img src={src} alt={`media-${index}`} className="absolute inset-0 w-full h-full object-cover" />
                                            </div>
                                            {isAdmin && (
                                            <button type="button" onClick={() => removeMedia(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <CloseIcon className="w-3 h-3" />
                                            </button>
                                            )}
                                    </div>
                                ))}
                                {mediaType === 'carousel' && isAdmin && (
                                    <label className="flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-100 min-h-[100px]">
                                        <ImagePlusIcon className="w-6 h-6 text-slate-400" />
                                        <span className="text-xs text-slate-500 mt-1">Aggiungi</span>
                                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />
                                    </label>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                        <div 
                            className="h-32 w-full bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 text-sm italic border-dashed"
                            style={{ aspectRatio: aspectRatio.replace('/', '/') }}
                        >
                            {mediaType === 'video' && videoSource === 'link' ? 'Carica copertina' : 'Anteprima formato'}
                    </div>
                )}
            </div>

            {/* Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label htmlFor="scheduledAt" className="block text-sm font-medium text-slate-700 mb-1">Data di pianificazione</label>
                <input
                    id="scheduledAt"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    readOnly={!isAdmin}
                    className={`block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${!isAdmin ? 'bg-slate-50' : ''}`}
                />
                </div>
                <div className="flex flex-col space-y-3">
                <div>
                        <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1">Stato</label>
                        <select id="status" value={status} onChange={(e) => setStatus(e.target.value as PostStatus)}
                        disabled={!isAdmin}
                        className={`block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${!isAdmin ? 'bg-slate-50 cursor-not-allowed' : ''}`}
                        >
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                </div>
                
                {isAdmin && (
                    <div className="flex items-center mt-auto pt-2">
                        <button
                            type="button"
                            onClick={() => setIsPinned(!isPinned)}
                            className={`flex items-center space-x-2 text-sm font-medium px-3 py-2 rounded-md transition-colors w-full justify-center border ${isPinned ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                        >
                            <PinIcon className="h-4 w-4" filled={isPinned} />
                            <span>{isPinned ? 'Post Fissato in Alto' : 'Fissa in Alto'}</span>
                        </button>
                    </div>
                )}
                </div>
            </div>
        </>
    );
};

// Helper component for AI and Comments to avoid duplication
const AiAndCommentsPanel = (props: any) => {
    const { isAdmin, onOpenSettings, content, mediaFiles, platform, handleSimulation, isSimulating, aiError, simulationResult, setSimulationResult, isEditing, post } = props;
    return (
        <div className="p-4">
             <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-4 text-white shadow-lg mb-6">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <SparklesIcon className="w-5 h-5 text-yellow-300" />
                        AI Critic
                    </h3>
                    {!simulationResult && (
                        <button 
                            onClick={handleSimulation}
                            disabled={isSimulating}
                            className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-full text-xs font-bold backdrop-blur-sm transition-all disabled:opacity-50"
                        >
                            {isSimulating ? 'Analisi...' : 'Simula Reazione'}
                        </button>
                    )}
                    {simulationResult && (
                        <button 
                            onClick={() => setSimulationResult(null)}
                            className="text-xs text-white/70 hover:text-white underline"
                        >
                            Reset
                        </button>
                    )}
                </div>

                {isSimulating && (
                    <div className="animate-pulse space-y-3">
                        <div className="h-2 bg-white/30 rounded w-3/4"></div>
                        <div className="h-2 bg-white/30 rounded w-1/2"></div>
                        <div className="h-20 bg-white/20 rounded w-full"></div>
                    </div>
                )}

                    {aiError && (
                    <div className="bg-red-500/20 border border-red-400/50 rounded p-3 text-xs mb-3">
                        <p className="font-bold mb-1">Errore AI</p>
                        <p>{aiError}</p>
                    </div>
                )}

                {!isSimulating && !simulationResult && !aiError && (
                    <p className="text-sm text-indigo-100 leading-relaxed">
                        Scopri cosa penserà il pubblico prima di pubblicare. 
                        {!isAdmin && " (Richiede API Key personale nelle impostazioni)."}
                    </p>
                )}

                {simulationResult && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-end gap-2 mb-4">
                            <span className="text-4xl font-extrabold">{simulationResult.viralityScore}</span>
                            <span className="text-sm text-indigo-200 mb-1.5">/100 Viralità</span>
                        </div>
                        
                        <div className="bg-white/10 rounded-lg p-3 mb-3 backdrop-blur-sm border border-white/10">
                            <p className="text-xs font-bold text-yellow-300 uppercase tracking-wider mb-1">Consiglio Tattico</p>
                            <p className="text-sm leading-tight">{simulationResult.improvementTip}</p>
                        </div>

                        <div className="space-y-2">
                            <p className="text-xs font-bold uppercase opacity-70">Commenti Simulati</p>
                            {simulationResult.simulatedComments.map((sim, idx) => (
                                <div key={idx} className="bg-white text-slate-800 p-2.5 rounded-lg text-xs shadow-sm">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="font-bold text-indigo-900">@{sim.user}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold 
                                            ${sim.type === 'Fan' ? 'bg-green-100 text-green-700' : 
                                                sim.type === 'Hater' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                                            {sim.type}
                                        </span>
                                    </div>
                                    <p className="text-slate-600 leading-snug">"{sim.comment}"</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* REAL COMMENTS SECTION */}
            {isEditing && post?.id && (
                <div className="border-t pt-4">
                        <Comments postId={post.id} />
                </div>
            )}
        </div>
    )
}

export default PostComposer;