export type AnnouncementAudience = 'company' | 'team';

export interface Announcement {
  id: number;
  title: string;
  message: string;
  imageUrl?: string | null;
  audience: AnnouncementAudience;
  teamId?: number | null;
  teamName?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  expiresAt?: string | null;
}

export interface AnnouncementFormValues {
  title: string;
  message: string;
  imageUri?: string | null;
  audience: AnnouncementAudience;
  teamId?: number | null;
  expiresAt?: Date | null;
}

export interface AnnouncementSeenPayload {
  announcementId: number;
  userId: number;
}


