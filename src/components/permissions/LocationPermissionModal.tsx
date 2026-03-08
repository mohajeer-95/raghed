import React from 'react';
import {PermissionModal} from './PermissionModal';
import {useLanguage} from '../../context/LanguageContext';

interface LocationPermissionModalProps {
  visible: boolean;
  onAllow: () => void;
  onNotNow: () => void;
}

export const LocationPermissionModal: React.FC<LocationPermissionModalProps> = ({
  visible,
  onAllow,
  onNotNow,
}) => {
  const {t} = useLanguage();

  return (
    <PermissionModal
      visible={visible}
      title={t('permissions.location.title')}
      message={t('permissions.location.message')}
      primaryLabel={t('permissions.location.allow')}
      secondaryLabel={t('permissions.common.notNow')}
      onPrimary={onAllow}
      onSecondary={onNotNow}
    />
  );
};

export default LocationPermissionModal;


