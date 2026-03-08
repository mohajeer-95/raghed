import {GoogleSignin, statusCodes} from '@react-native-google-signin/google-signin';
import {Platform} from 'react-native';

export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  photo?: string;
  idToken: string;
  accessToken?: string;
}

/**
 * Google Authentication Service
 * Handles Google Sign-In initialization and authentication
 */
class GoogleAuthService {
  private isConfigured = false;

  /**
   * Configure Google Sign-In
   * Call this once during app initialization
   * 
   * @param webClientId - Web client ID from Google Cloud Console (required for iOS)
   * @param androidClientId - Android client ID (optional, uses default if not provided)
   */
  async configure(webClientId?: string, androidClientId?: string): Promise<void> {
    if (this.isConfigured) {
      console.log('[GoogleAuth] Already configured');
      return;
    }

    try {
      GoogleSignin.configure({
        // iOS: Use webClientId for server-side verification
        // Android: Uses default client ID from google-services.json
        webClientId: webClientId, // Required for iOS, optional for Android
        offlineAccess: true, // Get access token for server-side verification
        forceCodeForRefreshToken: true, // Get refresh token
        scopes: ['email', 'profile'], // Request email and profile
      });

      this.isConfigured = true;
      console.log('[GoogleAuth] Configuration successful');
    } catch (error) {
      console.error('[GoogleAuth] Configuration error:', error);
      throw new Error('Failed to configure Google Sign-In');
    }
  }

  /**
   * Check if Google Play Services are available (Android only)
   */
  async hasPlayServices(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true; // iOS doesn't need Play Services check
    }

    try {
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      return true;
    } catch (error: any) {
      console.error('[GoogleAuth] Play Services error:', error);
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        return false;
      }
      throw error;
    }
  }

  /**
   * Sign in with Google
   * Returns user information and tokens
   */
  async signIn(): Promise<GoogleUserInfo> {
    try {
      // v12+: no isSignedIn(); use "hasPreviousSignIn" + "signInSilently"
      try {
        const hasPrev =
          typeof (GoogleSignin as any).hasPreviousSignIn === 'function'
            ? await (GoogleSignin as any).hasPreviousSignIn()
            : false;
        if (hasPrev && typeof (GoogleSignin as any).signInSilently === 'function') {
          const silentUser = await (GoogleSignin as any).signInSilently();
          if (silentUser) {
            return await this.extractUserInfo(silentUser);
          }
        }
      } catch (e) {
        // Ignore silent sign-in errors and proceed with interactive sign-in
        console.log('[GoogleAuth] Silent sign-in skipped:', (e as any)?.message || e);
      }

      // Check Play Services (Android)
      if (Platform.OS === 'android') {
        const hasPlayServices = await this.hasPlayServices();
        if (!hasPlayServices) {
          throw new Error('Google Play Services not available');
        }
      }

      // Sign in
      const userInfo = await GoogleSignin.signIn();
      if (!userInfo) {
        throw new Error('Failed to get user information');
      }

      return await this.extractUserInfo(userInfo);
    } catch (error: any) {
      console.error('[GoogleAuth] Sign in error:', error);

      // Handle specific error codes
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new Error('Sign in cancelled');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        throw new Error('Sign in already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('Google Play Services not available');
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error('Google sign in failed');
      }
    }
  }

  /**
   * Sign out from Google
   */
  async signOut(): Promise<void> {
    try {
      await GoogleSignin.signOut();
      console.log('[GoogleAuth] Signed out successfully');
    } catch (error) {
      console.error('[GoogleAuth] Sign out error:', error);
      throw new Error('Failed to sign out from Google');
    }
  }

  /**
   * Revoke access and sign out
   */
  async revokeAccess(): Promise<void> {
    try {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
      console.log('[GoogleAuth] Access revoked successfully');
    } catch (error) {
      console.error('[GoogleAuth] Revoke access error:', error);
      throw new Error('Failed to revoke Google access');
    }
  }

  /**
   * Get current user info if signed in
   */
  async getCurrentUser(): Promise<GoogleUserInfo | null> {
    try {
      const hasPrev =
        typeof (GoogleSignin as any).hasPreviousSignIn === 'function'
          ? await (GoogleSignin as any).hasPreviousSignIn()
          : false;
      if (!hasPrev) {
        return null;
      }

      if (typeof (GoogleSignin as any).signInSilently === 'function') {
        const userInfo = await (GoogleSignin as any).signInSilently();
        if (!userInfo) {
          return null;
        }
        return await this.extractUserInfo(userInfo);
      }

      // Fallback for older APIs if present
      const getCurrentUserFn = (GoogleSignin as any).getCurrentUser;
      if (typeof getCurrentUserFn === 'function') {
        const userInfo = await getCurrentUserFn.call(GoogleSignin);
        if (!userInfo) {
          return null;
        }
        return await this.extractUserInfo(userInfo);
      }

      return null;
    } catch (error) {
      console.error('[GoogleAuth] Get current user error:', error);
      return null;
    }
  }

  /**
   * Extract user information from Google Sign-In response
   */
  private async extractUserInfo(userInfo: any): Promise<GoogleUserInfo> {
    const user = userInfo?.user ?? userInfo;

    // v12+: tokens are accessed via getTokens()
    let idToken: string | undefined;
    let accessToken: string | undefined;
    try {
      if (typeof (GoogleSignin as any).getTokens === 'function') {
        const tokens = await (GoogleSignin as any).getTokens();
        idToken = tokens?.idToken;
        accessToken = tokens?.accessToken;
      }
    } catch (e) {
      console.log('[GoogleAuth] getTokens() failed (ignored):', (e as any)?.message || e);
    }

    // Fallbacks if tokens weren't available
    idToken = idToken || userInfo?.idToken || userInfo?.id_token || '';
    accessToken =
      accessToken ||
      userInfo?.serverAuthCode ||
      userInfo?.accessToken ||
      userInfo?.access_token ||
      undefined;

    return {
      id: String(user?.id ?? ''),
      email: user?.email ?? '',
      name: user?.name || user?.givenName || 'User',
      photo: user?.photo || undefined,
      idToken: idToken || '',
      accessToken: accessToken || undefined,
    };
  }
}

// Export singleton instance
export const googleAuthService = new GoogleAuthService();
