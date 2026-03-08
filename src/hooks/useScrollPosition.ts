import {useRef, useCallback, useEffect} from 'react';
import {ScrollView, FlatList} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';

/**
 * Hook to preserve scroll position when navigating away and back
 * Works with both ScrollView and FlatList
 * 
 * Usage with ScrollView:
 * ```tsx
 * const scrollRef = useRef<ScrollView>(null);
 * const {saveScrollPosition, restoreScrollPosition} = useScrollPosition('home-screen');
 * 
 * <ScrollView
 *   ref={scrollRef}
 *   onScroll={saveScrollPosition}
 *   scrollEventThrottle={16}
 * >
 *   ...
 * </ScrollView>
 * ```
 * 
 * Usage with FlatList:
 * ```tsx
 * const flatListRef = useRef<FlatList>(null);
 * const {saveScrollPosition, restoreScrollPosition} = useScrollPosition('favorites-screen');
 * 
 * <FlatList
 *   ref={flatListRef}
 *   onScroll={saveScrollPosition}
 *   scrollEventThrottle={16}
 *   ...
 * />
 * ```
 */
export const useScrollPosition = (screenKey: string) => {
  const scrollPositionRef = useRef<number>(0);
  const isRestoredRef = useRef<boolean>(false);

  const saveScrollPosition = useCallback(
    (event: any) => {
      const offsetY = event.nativeEvent.contentOffset?.y || 0;
      scrollPositionRef.current = offsetY;
    },
    [],
  );

  const restoreScrollPosition = useCallback(
    (scrollRef: React.RefObject<ScrollView | FlatList<any>>) => {
      if (scrollRef.current && scrollPositionRef.current > 0 && !isRestoredRef.current) {
        isRestoredRef.current = true;
        // Small delay to ensure layout is complete
        setTimeout(() => {
          if (scrollRef.current) {
            // For ScrollView
            if ('scrollTo' in scrollRef.current) {
              (scrollRef.current as ScrollView).scrollTo({
                y: scrollPositionRef.current,
                animated: false,
              });
            }
            // For FlatList
            else if ('scrollToOffset' in scrollRef.current) {
              (scrollRef.current as FlatList<any>).scrollToOffset({
                offset: scrollPositionRef.current,
                animated: false,
              });
            }
          }
        }, 100);
      }
    },
    [],
  );

  // Reset restore flag when screen loses focus
  useFocusEffect(
    useCallback(() => {
      isRestoredRef.current = false;
      return () => {
        // Position is already saved via onScroll
      };
    }, []),
  );

  return {
    saveScrollPosition,
    restoreScrollPosition,
    scrollPosition: scrollPositionRef.current,
  };
};

