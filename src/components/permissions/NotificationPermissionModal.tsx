import React from 'react';
import {PermissionModal} from './PermissionModal';
import {useLanguage} from '../../context/LanguageContext';

interface NotificationPermissionModalProps {
  visible: boolean;
  onEnable: () => void;
  onLater: () => void;
}

export const NotificationPermissionModal: React.FC<NotificationPermissionModalProps> = ({
  visible,
  onEnable,
  onLater,
}) => {
  const {t} = useLanguage();

  return (
    <PermissionModal
      visible={visible}
      title={t('permissions.notifications.title')}
      message={t('permissions.notifications.message')}
      primaryLabel={t('permissions.notifications.enable')}
      secondaryLabel={t('permissions.common.later')}
      onPrimary={onEnable}
      onSecondary={onLater}
    />
  );
};

export default NotificationPermissionModal;


