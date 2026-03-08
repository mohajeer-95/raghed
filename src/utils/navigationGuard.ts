import React, {useRef, useCallback, useEffect} from 'react';

/**
 * Navigation Guard Hook
 * Prevents double taps on navigation buttons during transitions
 * 
 * Usage:
 * ```tsx
 * const {isNavigating, handleNavigation} = useNavigationGuard();
 * 
 * <Button
 *   onPress={() => handleNavigation(() => navigation.navigate('Screen'))}
 *   disabled={isNavigating}
 * />
 * ```
 */
export const useNavigationGuard = () => {
  const isNavigatingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleNavigation = useCallback(
    (navigationFn: () => void) => {
      // Prevent double taps
      if (isNavigatingRef.current) {
        return;
      }

      isNavigatingRef.current = true;
      navigationFn();

      // Reset after transition duration (250ms)
      timeoutRef.current = setTimeout(() => {
        isNavigatingRef.current = false;
      }, 250);
    },
    [],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    isNavigating: isNavigatingRef.current,
    handleNavigation,
  };
};

