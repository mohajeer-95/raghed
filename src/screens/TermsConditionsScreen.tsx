import React from 'react';
import {useTranslation} from 'react-i18next';
import {PolicyDocumentLayout} from '../components/policy';

/**
 * Navigation:
 * `navigation.navigate('TermsConditionsScreen');`
 */
const TermsConditionsScreen: React.FC = () => {
  const {t} = useTranslation();
  return <PolicyDocumentLayout documentKind="terms" screenTitle={t('legal.termsTitle')} />;
};

export default TermsConditionsScreen;
