
export enum SocialPlatform {
  Facebook = 'Facebook',
  Twitter = 'Twitter',
  Instagram = 'Instagram',
  LinkedIn = 'LinkedIn',
}

export enum PostStatus {
  Draft = 'Bozza',
  PendingApproval = 'In attesa di approvazione',
  Approved = 'Approvato',
  Scheduled = 'Pianificato',
  Published = 'Pubblicato',
  NeedsRevision = 'Da rivedere',
}

export type AspectRatio = '1/1' | '4/5' | '16/9' | '9/16';

export type MediaType = 'image' | 'video' | 'carousel';

export interface Post {
  id?: string;
  platform: SocialPlatform;
  content: string;
  image?: string; // Deprecato, mantenuto per retrocompatibilità
  mediaUrls: string[]; // Array di stringhe base64. Se videoUrl è presente, qui c'è la copertina.
  videoUrl?: string; // URL esterno per i video (YouTube, etc.)
  mediaType: MediaType;
  status: PostStatus;
  scheduledAt: Date;
  createdAt: Date;
  aspectRatio?: AspectRatio;
  isPinned?: boolean;
}

export type View = 'calendar' | 'feed' | 'profile';

export interface ProfileData {
  id?: SocialPlatform;
  username: string;
  handle?: string;
  name: string;
  bio: string;
  photoURL?: string;
  stats: {
    posts?: string;
    followers?: string;
    following?: string;
    friends?: string;
    connections?: string;
  };
}

export type UserRole = 'admin' | 'client';

export interface Project {
  id: string;
  name: string;
  ownerUid: string;
  members: { [uid: string]: UserRole };
  memberUids: string[];
}

export interface Comment {
    id: string;
    text: string;
    authorUid: string;
    authorName: string;
    authorPhotoURL: string;
    createdAt: Date;
}

export interface Invitation {
  id?: string;
  projectId: string;
  projectName: string;
  email: string;
  role: UserRole;
  invitedBy: string; 
  createdAt: Date;
}

export interface Member {
    uid: string;
    displayName: string;
    email: string;
    photoURL: string;
    role: UserRole;
    status: 'active' | 'pending';
}