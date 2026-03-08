import {Asset} from 'react-native-image-picker';
import api from './api';

export const uploadAnnouncementImage = async (asset: Asset) => {
  if (!asset.uri) {
    throw new Error('Image URI is missing');
  }

  const formData = new FormData();
  formData.append('file', {
    uri: asset.uri,
    type: asset.type || 'image/jpeg',
    name: asset.fileName || 'announcement.jpg',
  } as any);

  const response = await api.post('/api/v1/uploads/announcements', formData, {
    headers: {'Content-Type': 'multipart/form-data'},
  });

  if (response?.data?.error) {
    throw new Error(response?.data?.message || 'Failed to upload image');
  }

  return response?.data?.data?.url as string;
};


