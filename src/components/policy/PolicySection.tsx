import React, {memo, useMemo} from 'react';
import {View, Text} from 'react-native';
import type {LegalDocumentSection} from '../../constants/policies/types';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {createPolicySectionStyles} from './styles/policySectionStyles';

export type PolicySectionProps = {
  section: LegalDocumentSection;
  showSeparator: boolean;
};

const PolicySectionComponent: React.FC<PolicySectionProps> = ({section, showSeparator}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const styles = useMemo(() => createPolicySectionStyles(theme, isRTL), [theme, isRTL]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{section.title}</Text>
      {section.paragraphs.map((paragraph, index) => (
        <Text key={`${section.id}-p-${index}`} style={styles.paragraph}>
          {paragraph}
        </Text>
      ))}
      {showSeparator ? <View style={styles.separator} /> : null}
    </View>
  );
};

export const PolicySection = memo(PolicySectionComponent);
