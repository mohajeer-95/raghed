import React, {useEffect, useMemo, useState, useCallback} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {useTranslation} from 'react-i18next';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';
import {creditCardService} from '../services/creditCards';
import Toast from 'react-native-toast-message';
import {MainStackParamList} from '../types';
import {CreditCardsListSkeleton} from '../components/ecommerce/SkeletonLoader';

type RouteProps = RouteProp<MainStackParamList, 'CreditCards'>;

const CreditCardsScreen: React.FC = () => {
  const {t} = useTranslation();
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProps>();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [cards, setCards] = useState<
    Array<{
      id: string;
      brand: string;
      last4: string;
      holder?: string;
      expiry_date?: string;
      is_default?: number | boolean;
    }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleAddCard = () => {
    navigation.navigate('AddEditCreditCard', {mode: 'add'});
  };

  const loadCards = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const list = await creditCardService.list();
      setCards(list);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('creditCardsScreen.toast.loadFailed'),
        text2: error?.message || t('common.toast.pleaseTryAgain'),
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const handleRefresh = useCallback(() => {
    loadCards(true);
  }, [loadCards]);

  // Handle card added/edited from AddEditCreditCardScreen
  useEffect(() => {
    const updated = route.params?.updatedCard;
    const mode = route.params?.mode;
    if (updated) {
      const normalized = {
        id: String(updated.id),
        brand: updated.brand || 'Card',
        last4: updated.last4 || '',
        holder: updated.holder || updated.name,
        expiry_date: updated.expiry_date,
        is_default: updated.is_default ? 1 : 0,
      };
      setCards(prev => {
        let next = prev;
        if (mode === 'edit') {
          next = prev.map(c => (c.id === normalized.id ? {...c, ...normalized} : c));
        } else {
          next = [...prev, normalized];
        }
        if (normalized.is_default) {
          next = next.map(c => (c.id === normalized.id ? {...c, is_default: 1} : {...c, is_default: 0}));
        }
        return next;
      });
    }
  }, [route.params]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={palette.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('creditCardsScreen.title')}</Text>
        <TouchableOpacity onPress={handleAddCard} style={styles.headerAddButton}>
          <Icon name="add" size={24} color={palette.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[palette.primary]}
            tintColor={palette.primary}
          />
        }>
        {loading && cards.length === 0 ? (
          <CreditCardsListSkeleton count={3} />
        ) : cards.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="credit-card" size={64} color={palette.textSecondary} />
            <Text style={styles.emptyTitle}>{t('creditCardsScreen.emptyTitle')}</Text>
            <Text style={styles.emptyText}>
              {t('creditCardsScreen.emptySubtitle')}
            </Text>
            <TouchableOpacity
              style={styles.addButtonLarge}
              onPress={handleAddCard}
              activeOpacity={0.7}>
              <Icon name="add" size={20} color={colors.white} />
              <Text style={styles.addButtonText}>{t('creditCardsScreen.addCard')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cardsContainer}>
            {cards.map(card => {
              const isSelected = card.is_default === 1 || card.is_default === true;
              const formatExpiry = (expiry?: string) => {
                if (!expiry) return '';
                // Handle formats like "12/26" or "2026-12" or "12-26"
                const parts = expiry.replace(/\s/g, '').split(/[\/\-]/);
                if (parts.length >= 2) {
                  const month = parts[0].padStart(2, '0');
                  const year = parts[1].length === 2 ? parts[1] : parts[1].slice(-2);
                  return `${month}/${year}`;
                }
                return expiry;
              };
              
              return (
                <View
                  key={card.id}
                  style={[
                    styles.card,
                    {
                      borderColor: isSelected ? palette.success : 'transparent',
                      backgroundColor: theme.name === 'dark' ? palette.surface : '#F8F8F8',
                      shadowColor: palette.shadow,
                    },
                  ]}>
                  {/* Card icon */}
                  <Icon name="credit-card" size={24} color={palette.textSecondary} style={styles.cardIcon} />
                  
                  {/* Card info */}
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardBrand, {color: palette.text}]}>
                      {card.brand} •••• {card.last4}
                    </Text>
                    {card.holder ? (
                      <Text style={[styles.cardHolder, {color: palette.text}]}>{card.holder}</Text>
                    ) : null}
                    {card.expiry_date ? (
                      <Text style={[styles.cardExpiry, {color: palette.textSecondary}]}>
                        {t('creditCardsScreen.expires')} {formatExpiry(card.expiry_date)}
                      </Text>
                    ) : null}
                  </View>
                  
                  {/* Right side: selection indicator and delete */}
                  <View style={styles.cardActions}>
                    {isSelected ? (
                      <Icon name="check-circle" size={24} color={palette.success} />
                    ) : (
                      <View style={[styles.radioButton, {borderColor: palette.textSecondary}]} />
                    )}
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate('AddEditCreditCard', {
                          mode: 'edit',
                          card: {
                            id: card.id,
                            name: card.holder || '',
                            holder: card.holder,
                            brand: card.brand,
                            last4: card.last4,
                            expiry_date: card.expiry_date,
                            is_default: card.is_default,
                          },
                        })
                      }
                      hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                      style={styles.editButton}>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={async () => {
                        // TODO: Implement delete functionality
                        Alert.alert(
                          t('creditCardsScreen.deleteDialog.title'),
                          t('creditCardsScreen.deleteDialog.message'),
                          [
                            {text: t('common.cancel'), style: 'cancel'},
                            {
                              text: t('common.delete'),
                              style: 'destructive',
                              onPress: async () => {
                                try {
                                  // await creditCardService.delete(card.id);
                                  Toast.show({
                                    type: 'success',
                                    text1: t('creditCardsScreen.toast.deleted'),
                                  });
                                  // Reload cards
                                  const list = await creditCardService.list();
                                  setCards(list);
                                } catch (error: any) {
                                  Toast.show({
                                    type: 'error',
                                    text1: t('creditCardsScreen.toast.deleteFailed'),
                                    text2: error?.message || t('common.toast.pleaseTryAgain'),
                                  });
                                }
                              },
                            },
                          ],
                        );
                      }}
                      hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                      style={styles.deleteButton}>
                      <Icon name="delete" size={22} color={colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      // Make top safe-area (above header) match the header background.
      backgroundColor: palette.surface,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
    },
    backButton: {
      padding: 4,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      flex: 1,
      textAlign: 'center',
      marginHorizontal: 16,
    },
    headerAddButton: {
      padding: 4,
      width: 32,
      alignItems: 'flex-end',
    },
    scrollView: {
      flex: 1,
      backgroundColor: palette.background,
    },
    scrollContent: {
      flexGrow: 1,
      padding: 20,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      marginTop: 24,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
      marginBottom: 32,
      paddingHorizontal: 40,
    },
    addButtonLarge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 12,
      gap: 8,
    },
    addButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.white,
    },
    cardsContainer: {
      gap: 16,
    },
    card: {
      borderWidth: 2,
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    cardIcon: {
      marginRight: 16,
    },
    cardInfo: {
      flex: 1,
    },
    cardBrand: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 4,
    },
    cardHolder: {
      fontSize: 14,
      marginBottom: 4,
    },
    cardExpiry: {
      fontSize: 13,
    },
    cardActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
    },
    editButton: {
      padding: 4,
    },
    deleteButton: {
      padding: 4,
    },
  });
};

export default CreditCardsScreen;

