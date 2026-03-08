import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import PressableFeedback from '../common/PressableFeedback';

export type Card = {
  id: string;
  brand: string;
  last4: string;
  holder?: string;
};

type CreditCardSelectorProps = {
  cards: Card[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAddNew?: () => void;
};

export const PaymentCardItem: React.FC<{
  card: Card;
  selected: boolean;
  onPress: () => void;
}> = ({card, selected, onPress}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;

          return (
            <PressableFeedback
              key={card.id}
              feedbackType="opacity"
              pressOpacity={0.85}
              onPress={onPress}
              style={[
                styles.cardRow,
                {
          borderColor: selected ? palette.primary : palette.border,
          backgroundColor: selected
                    ? palette.surfaceAlt || palette.background
                    : palette.surface,
          flexDirection: isRTL ? 'row-reverse' : 'row',
                },
              ]}>
              <Icon
        name={selected ? 'check-circle' : 'credit-card'}
                size={18}
        color={selected ? palette.primary : palette.textSecondary}
              />
      <View style={[styles.cardInfo, isRTL && {alignItems: 'flex-end'}]}>
                <Text style={[styles.brand, {color: palette.text}]}>
                  {card.brand} •••• {card.last4}
                </Text>
                {card.holder ? (
                  <Text style={[styles.holder, {color: palette.textSecondary}]}>
                    {card.holder}
                  </Text>
                ) : null}
              </View>
            </PressableFeedback>
          );
};

const CreditCardSelectorComponent: React.FC<CreditCardSelectorProps> = ({
  cards,
  selectedId,
  onSelect,
  onAddNew,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const palette = theme.colors;

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
        ]}>
        {t('checkout.payment.title')}
      </Text>
      {cards.length === 0 ? (
        <Text
          style={[
            styles.empty,
            {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
          ]}>
          {t('checkout.payment.empty')}
        </Text>
      ) : (
        cards.map(card => (
          <PaymentCardItem
            key={card.id}
            card={card}
            selected={card.id === selectedId}
            onPress={() => onSelect(card.id)}
          />
        ))
      )}

      <PressableFeedback
        feedbackType="opacity"
        pressOpacity={0.7}
        style={styles.addNew}
        onPress={onAddNew}>
        <Icon name="plus" size={16} color={palette.primary} />
        <Text style={[styles.addText, {color: palette.primary}]}>
          {t('checkout.payment.addNew')}
        </Text>
      </PressableFeedback>
    </View>
  );
};

export const CreditCardSelector = memo(CreditCardSelectorComponent);

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  empty: {
    fontSize: 14,
  },
  cardRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  brand: {
    fontSize: 14,
    fontWeight: '700',
  },
  holder: {
    fontSize: 13,
    marginTop: 4,
  },
  addNew: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

