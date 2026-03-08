import React, {createContext, useState, useContext, useEffect} from 'react';
import {InteractionManager, Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from '../services/api';
import {googleAuthService, GoogleUserInfo} from '../services/googleAuth';
import {notificationService} from '../services/notificationService';

export interface SignupResult {
  userId: number;
  otp: string;
  otpReference: string;
  token: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (name: string, email: string, phoneNumber: string, password: string) => Promise<SignupResult>;
  signupWithGoogle: () => Promise<void>;
  verifyOTP: (otp: string, otpReference: string, phoneNumber: string, forPasswordReset?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const applyAuthStateSafely = (nextToken: string) => {
    // On Fabric, updating auth state can trigger large tree mounts/unmounts.
    // Deferring reduces RCTComponentViewRegistry assertion crashes during transitions.
    // Reduced delay to make navigation more responsive
    console.log('[Auth] Applying auth state safely with token:', nextToken?.substring(0, 20) + '...');
    
    // Set state immediately for faster navigation response
    setToken(nextToken);
    setIsAuthenticated(true);
    console.log('[Auth] Auth state updated immediately - isAuthenticated is now true');
    
    // Also ensure it's set after interactions as a backup
    InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        console.log('[Auth] Confirming auth state after interactions');
        setToken(nextToken);
        setIsAuthenticated(true);
      }, 50);
    });
  };

  useEffect(() => {
    // Check if user is already logged in
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        setToken(storedToken);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const trimmedEmail = email.trim();
      console.log('[Auth] Logging in with email:', trimmedEmail);

      // Generate or retrieve device token (using a simple identifier)
      let deviceToken = await AsyncStorage.getItem('device_token');
      if (!deviceToken) {
        // Generate a simple device token if not exists
        deviceToken = `device_${Platform.OS}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await AsyncStorage.setItem('device_token', deviceToken);
      }

      // Determine device type
      const deviceType = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

      const response = await api.post('/api/auth/login', {
        email: trimmedEmail,
        password,
        device_token: deviceToken,
        device_type: deviceType,
      });

      console.log('[Auth] Response status:', response.status);
      const data = response.data;
      console.log('[Auth] Response body:', data);

      // Check if request was successful
      if (!data?.success) {
        throw new Error(data?.message || 'Login failed');
      }

      // Extract token from new response structure
      const receivedToken = data?.data?.token;
      if (!receivedToken) {
        throw new Error('No token received from server.');
      }

      // Store token and user data
      await AsyncStorage.setItem('token', receivedToken);
      console.log('[Auth] Token stored in AsyncStorage');
      
      // Optionally store user data
      if (data?.data) {
        await AsyncStorage.setItem('user_data', JSON.stringify(data.data));
        console.log('[Auth] User data stored');
      }
      
      console.log('[Auth] Calling applyAuthStateSafely');
      applyAuthStateSafely(receivedToken);
    } catch (error: any) {
      console.error('[Auth] Login error:', error);
      // Extract error message from response if available
      const errorMessage = error?.response?.data?.message || error?.message || 'Login failed';
      throw new Error(errorMessage);
    }
  };

  const signup = async (name: string, email: string, phoneNumber: string, password: string): Promise<SignupResult> => {
    try {
      const trimmedEmail = email.trim();
      console.log('[Auth] Signing up with email:', trimmedEmail);

      // Generate or retrieve device token
      let deviceToken = await AsyncStorage.getItem('device_token');
      if (!deviceToken) {
        deviceToken = `device_${Platform.OS}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await AsyncStorage.setItem('device_token', deviceToken);
      }

      // Determine device type
      const deviceType = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

      const response = await api.post('/api/auth/signup', {
        name: name.trim(),
        email: trimmedEmail,
        phone_number: phoneNumber.trim(),
        password,
        device_token: deviceToken,
        device_type: deviceType,
      });

      console.log('[Auth] Signup response status:', response.status);
      const data = response.data;
      console.log('[Auth] Signup response body:', data);

      // Check if request was successful
      if (!data?.success) {
        throw new Error(data?.message || 'Signup failed');
      }

      // Extract data from response
      const responseData = data?.data;
      if (!responseData) {
        throw new Error('No data received from server.');
      }

      const result: SignupResult = {
        userId: responseData.userId,
        otp: responseData.otp,
        otpReference: responseData.otp_reference,
        token: responseData.token,
      };

      // Store token temporarily (will be confirmed after OTP verification)
      await AsyncStorage.setItem('temp_token', result.token);
      
      // Store signup data for OTP verification
      await AsyncStorage.setItem('signup_data', JSON.stringify({
        userId: result.userId,
        email: trimmedEmail,
        otpReference: result.otpReference,
      }));

      return result;
    } catch (error: any) {
      console.error('[Auth] Signup error:', error);

      // Prefer specific field validation messages when available
      let validationMessage: string | undefined;
      const validationErrors = error?.response?.data?.data;
      if (validationErrors && typeof validationErrors === 'object') {
        const firstKey = Object.keys(validationErrors)[0];
        const firstValue = (validationErrors as any)[firstKey];
        if (Array.isArray(firstValue) && firstValue.length) {
          validationMessage = firstValue[0];
        } else if (typeof firstValue === 'string') {
          validationMessage = firstValue;
        }
      }

      const errorMessage =
        validationMessage ||
        error?.response?.data?.message ||
        error?.message ||
        'Signup failed';

      throw new Error(errorMessage);
    }
  };

  const verifyOTP = async (otp: string, otpReference: string, phoneNumber: string, forPasswordReset: boolean = false) => {
    try {
      const tempToken = await AsyncStorage.getItem('temp_token');
      if (!tempToken) {
        throw new Error('Session expired. Please sign up again.');
      }

      const response = await api.post(
        '/api/verify-otp',
        {
          otp,
          otp_reference: otpReference,
          phone_number: phoneNumber,
          for_password_reset: forPasswordReset,
        },
        {
          headers: {
            Authorization: `Bearer ${tempToken}`,
          },
        }
      );

      const data = response.data;
      console.log('[Auth] OTP verification response:', data);

      if (!data?.success) {
        throw new Error(data?.message || 'OTP verification failed');
      }

      // Get the final token (from response or use temp token)
      const finalToken = data?.data?.token || tempToken;

      // Store token permanently
      await AsyncStorage.setItem('token', finalToken);
      await AsyncStorage.removeItem('temp_token');
      await AsyncStorage.removeItem('signup_data');

      // Update auth state
      applyAuthStateSafely(finalToken);
    } catch (error: any) {
      console.error('[Auth] OTP verification error:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'OTP verification failed';
      throw new Error(errorMessage);
    }
  };

  const loginWithGoogle = async () => {
    try {
      // Step 1: Sign in with Google
      const googleUser: GoogleUserInfo = await googleAuthService.signIn();

      console.log('[Auth] Google sign in successful:', {
        email: googleUser.email,
        name: googleUser.name,
      });

      // Step 2: Generate or retrieve device token
      let deviceToken = await AsyncStorage.getItem('device_token');
      if (!deviceToken) {
        deviceToken = `device_${Platform.OS}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await AsyncStorage.setItem('device_token', deviceToken);
      }

      const deviceType = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

      // Step 3: Send Google token to backend
      // Backend expects: id_token, device_token, device_type
      let response;
      try {
        response = await api.post('/api/auth/google-login', {
          id_token: googleUser.idToken,
          device_token: deviceToken,
          device_type: deviceType,
        });
      } catch (error: any) {
        // Backward compatibility (older backend route)
        if (error?.response?.status === 404) {
          response = await api.post('/api/auth/google', {
            id_token: googleUser.idToken,
            device_token: deviceToken,
            device_type: deviceType,
          });
        } else {
          throw error;
        }
      }

      // Keep sending these optional fields only if backend needs them later
      // (not required by current /api/auth/google-login contract)
      // google_id: googleUser.id,
      // email: googleUser.email,
      // name: googleUser.name,
      // photo: googleUser.photo,
      // access_token: googleUser.accessToken,

      console.log('[Auth] Google auth response status:', response.status);
      const data = response.data;
      console.log('[Auth] Google auth response body:', data);

      // Handle different response structures
      let responseData = data;
      if (data?.data) {
        responseData = data.data;
      }
      if (data?.success && data?.data) {
        responseData = data.data;
      }

      // Extract token
      const receivedToken = responseData?.token || responseData?.access_token;
      if (!receivedToken) {
        throw new Error('No token received from server');
      }

      // Store token
      await AsyncStorage.setItem('token', receivedToken);

      // Store user data if provided
      if (responseData?.user) {
        await AsyncStorage.setItem('user_data', JSON.stringify(responseData.user));
      } else {
        // Store basic user data from Google
        await AsyncStorage.setItem(
          'user_data',
          JSON.stringify({
            id: responseData?.userId || googleUser.id,
            name: googleUser.name,
            email: googleUser.email,
            avatarUrl: googleUser.photo,
          }),
        );
      }

      applyAuthStateSafely(receivedToken);
    } catch (error: any) {
      console.error('[Auth] Google login error:', error);
      
      // Don't throw error for user cancellation
      if (error.message === 'Sign in cancelled') {
        throw error;
      }

      // Extract error message from response if available
      const errorMessage = error?.response?.data?.message || error?.message || 'Google authentication failed';
      throw new Error(errorMessage);
    }
  };

  const signupWithGoogle = async () => {
    // Google signup uses the same flow as login
    // Backend will create account if user doesn't exist
    return loginWithGoogle();
  };

  const logout = async () => {
    try {
      // Notify backend to invalidate token/session
      try {
        console.log('[Auth] Logging out via API');
        await api.post('/api/auth/logout', {});
      } catch (error: any) {
        // Log but don't block local logout
        console.error('[Auth] Logout API error (ignored for client cleanup):', {
          message: error?.message,
          response: error?.response?.data,
          status: error?.response?.status,
        });
      }

      // Sign out from Google if signed in
      try {
        await googleAuthService.signOut();
      } catch (error) {
        // Ignore Google sign out errors
        console.log('[Auth] Google sign out error (ignored):', error);
      }

      // Delete FCM token
      try {
        await notificationService.deleteToken();
      } catch (error) {
        // Ignore notification token deletion errors
        console.log('[Auth] Notification token deletion error (ignored):', error);
      }

      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user_data');
      await AsyncStorage.removeItem('temp_token');
      await AsyncStorage.removeItem('signup_data');
      setToken(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        token,
        login,
        loginWithGoogle,
        signup,
        signupWithGoogle,
        verifyOTP,
        logout,
        loading,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

