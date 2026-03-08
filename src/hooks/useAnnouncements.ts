import {useQuery} from '@tanstack/react-query';
import api from '../services/api';
import {Announcement, AnnouncementAudience} from '../types/announcement';

const normalizeAudience = (value?: string): AnnouncementAudience => {
  if (!value) {
    return 'company';
  }
  return value.toLowerCase() === 'team' ? 'team' : 'company';
};

const normalizeAnnouncement = (payload: any): Announcement => ({
  id: payload.id,
  title: payload.title,
  message: payload.message,
  imageUrl: payload.imageUrl ?? payload.image_url ?? null,
  audience: normalizeAudience(payload.audience),
  teamId: payload.teamId ?? payload.team_id ?? payload.team?.id ?? null,
  teamName: payload.teamName ?? payload.team_name ?? payload.team?.name ?? undefined,
  isActive: Boolean(
    typeof payload.isActive === 'boolean' ? payload.isActive : payload.is_active ?? true,
  ),
  createdAt: payload.createdAt ?? payload.created_at ?? undefined,
  updatedAt: payload.updatedAt ?? payload.updated_at ?? undefined,
  expiresAt: payload.expiresAt ?? payload.expires_at ?? null,
});

// Only keep usePendingAnnouncement as it's used by HomeScreen
export const usePendingAnnouncement = (userId?: number | null) => {
  return useQuery<Announcement | null>({
    queryKey: ['announcement', 'pending', userId],
    enabled: !!userId,
    queryFn: async () => {
      const response = await api.get(`/api/v1/announcements/user/${userId}/pending`);
      const payload = response.data?.data;
      return payload ? normalizeAnnouncement(payload) : null;
    },
  });
};


