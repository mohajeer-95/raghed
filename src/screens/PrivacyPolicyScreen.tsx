import React from 'react';
import {useTranslation} from 'react-i18next';
import {PolicyDocumentLayout} from '../components/policy';

/**
 * Navigation (Drawer / stack):
 * `navigation.navigate('PrivacyPolicyScreen');`
 */
const PrivacyPolicyScreen: React.FC = () => {
  const {t} = useTranslation();
  return <PolicyDocumentLayout documentKind="privacy" screenTitle={t('legal.privacyTitle')} />;
};

export default PrivacyPolicyScreen;
