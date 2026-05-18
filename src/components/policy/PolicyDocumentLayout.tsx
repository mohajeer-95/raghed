import React, {useMemo} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import type {LegalDocumentKind} from '../../constants/policies/types';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {useLegalDocument} from '../../hooks/useLegalDocument';
import {PolicySection} from './PolicySection';
import {createPolicyDocumentLayoutStyles} from './styles/policyDocumentLayoutStyles';

export type PolicyDocumentLayoutProps = {
  documentKind: LegalDocumentKind;
  screenTitle: string;
};

export const PolicyDocumentLayout: React.FC<PolicyDocumentLayoutProps> = ({
  documentKind,
  screenTitle,
}) => {
  const navigation = useNavigation();
  const {t} = useTranslation();
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createPolicyDocumentLayoutStyles(theme, isRTL, insets.bottom),
    [theme, isRTL, insets.bottom],
  );
  const {status, sections} = useLegalDocument(documentKind);


  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel={t('legal.back')}>
          <Icon name={isRTL ? 'arrow-forward' : 'arrow-back'} size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={2}>
          {screenTitle}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {status === 'loading' ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingCaption}>{t('legal.loading')}</Text>
        </View>
      ) : null}

      {status === 'ready' ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollInner}
          showsVerticalScrollIndicator={false}
          bounces
          overScrollMode="always">
          {sections.map((section, index) => (
            <PolicySection
              key={section.id}
              section={section}
              showSeparator={index < sections.length - 1}
            />
          ))}
          <Text style={styles.footer}>{t('legal.lastUpdated')}</Text>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
};
