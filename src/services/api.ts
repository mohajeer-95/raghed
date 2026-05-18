import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import Toast from 'react-native-toast-message';
import i18n from '../i18n';

/**
 * Production API URL
 */
const PRODUCTION_API_URL = 'https://raghedapps.com/rageed/public';

/**
 * Development configuration
 * Update this IP if you prefer hitting your machine via local network instead of 10.0.2.2.
 * Leave it empty to fall back to the Android emulator loopback (10.0.2.2).
 */
const ANDROID_LAN_IP = 'https://raghedapps.com/rageed/public';
const API_PORT = 7777;

const getBaseURL = () => {
  // Use production URL in production builds
  if (!__DEV__) {
    return PRODUCTION_API_URL;
  }

  // Development URLs
  if (Platform.OS === 'android') {
    if (ANDROID_LAN_IP) {
      return ANDROID_LAN_IP;
    }
    // Android emulator default loopback
    return PRODUCTION_API_URL;
  }

  // iOS simulator / web
  return PRODUCTION_API_URL;
};

export const API_BASE_URL = getBaseURL();

// Log the base URL being used for debugging
console.log('[API] Base URL:', API_BASE_URL);

/**
 * Lightweight fetch-based client that emulates axios' response shape.
 * We read the response stream manually to avoid React Native's known
 * issues with chunked transfer encoding returning empty bodies.
 */
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    console.log('[API] ApiClient initialized with baseURL:', this.baseURL);
  }

  private logRequest(method: string, url: string, extras?: Record<string, any>) {
    const meta = {
      ...extras,
    };
    console.log(`[API][Request] ${method} ${url}`, meta);
  }

  private logResponse(
    method: string,
    url: string,
    status: number,
    bodyPreview: string | null,
  ) {
    const preview =
      bodyPreview && bodyPreview.length > 200
        ? `${bodyPreview.substring(0, 200)}…`
        : bodyPreview;
    console.log(`[API][Response] ${status} ${method} ${url}`, preview);
  }

  private async getHeaders(customHeaders?: Record<string, string>) {
    const token = await AsyncStorage.getItem('token');
    console.log('token :::::::::::    >>>>>>  ', token);
    const language = await AsyncStorage.getItem('language') || 'ar'; // Default to 'ar' as per API example
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'Accept-Language': language,
      ...customHeaders,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }

  private async readBody<T>(response: Response): Promise<T | null> {
    // Use fallback method which is more reliable in React Native
    return this.fallbackBodyRead<T>(response);
  }

  private async fallbackBodyRead<T>(response: Response): Promise<T | null> {
    try {
      return (await response.clone().json()) as T;
    } catch {}

    try {
      const text = await response.clone().text();
      return text ? (JSON.parse(text) as T) : null;
    } catch {}

    return null;
  }

  private async handleResponse<T>(response: Response, url: string, method: string) {
    const data = await this.readBody<T>(response);
    console.log('Response data :::::::::::    >>>>>>  ', data);
    this.logResponse(method, url, response.status, data ? JSON.stringify(data) : null);

    if (!response.ok) {
      const errorData: any =
        data || {message: response.statusText || 'Request failed'};
      const message =
        errorData?.message || `Request failed with status ${response.status}`;

      Toast.show({
        type: 'error',
        text1: i18n.t('common.toast.requestFailedTitle'),
        text2: message,
      });

      const error: any = new Error(message);
      error.response = {
        status: response.status,
        data: errorData,
        headers: response.headers,
      };
      throw error;
    }

    if (!data) {
      console.warn('[API] Empty response body received');
    }

    return {
      data: data ?? ({} as T),
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      config: {url},
    };
  }

  async get<T = any>(url: string, config?: {params?: Record<string, any>}) {
    let fullUrl = `${this.baseURL}${url}`;

    if (config?.params) {
      const params = new URLSearchParams();
      Object.entries(config.params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      });
      const queryString = params.toString();
      if (queryString) {
        fullUrl = `${fullUrl}?${queryString}`;
      }
    }

    const headers = await this.getHeaders();

    this.logRequest('GET', fullUrl, {params: config?.params});

    try {
      const fetchOptions: RequestInit = {
        method: 'GET',
        headers,
        credentials: 'omit',
      };

      const response = await fetch(fullUrl, fetchOptions);
      return this.handleResponse<T>(response, url, 'GET');
    } catch (error: any) {
      // Handle network errors (connection refused, timeout, etc.)
      if (error.message === 'Network request failed' || error.name === 'TypeError') {
        const networkError: any = new Error(
          `Unable to connect to server. Please check your internet connection and try again.`,
        );
        networkError.isNetworkError = true;
        networkError.originalError = error;
        console.error('[API] Network error (GET):', {
          url: fullUrl,
          baseURL: this.baseURL,
          error: error.message,
          errorName: error.name,
          stack: error.stack,
        });
        throw networkError;
      }
      throw error;
    }
  }

  async post<T = any>(url: string, data?: any, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    const headers = await this.getHeaders(config?.headers);
    const isFormData = data instanceof FormData;
    if (isFormData && headers['Content-Type']) {
      delete headers['Content-Type'];
    }

    this.logRequest('POST', fullUrl, {data});

    // Create abort controller for timeout
    const controller = new AbortController();
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    try {
      timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const fetchOptions: RequestInit = {
        method: 'POST',
        headers,
        body: isFormData ? data : data ? JSON.stringify(data) : undefined,
        signal: controller.signal,
      };

      console.log('[API] Attempting POST request to:', fullUrl);
      console.log('[API] Request headers:', JSON.stringify(headers, null, 2));
      
      const response = await fetch(fullUrl, fetchOptions);
      if (timeoutId) clearTimeout(timeoutId);

      console.log('[API] Response received, status:', response.status);
      return this.handleResponse<T>(response, url, 'POST');
    } catch (error: any) {
      if (timeoutId) clearTimeout(timeoutId);
      
      // Handle abort (timeout)
      if (error.name === 'AbortError') {
        const timeoutError: any = new Error('Request timeout. Please try again.');
        timeoutError.isTimeout = true;
        console.error('[API] Request timeout:', fullUrl);
        throw timeoutError;
      }
      
      // Handle network errors (connection refused, timeout, etc.)
      if (error.message === 'Network request failed' || error.name === 'TypeError') {
        const networkError: any = new Error(
          `Unable to connect to server. Please check your internet connection and try again.`,
        );
        networkError.isNetworkError = true;
        networkError.originalError = error;
        console.error('[API] Network error (POST):', {
          url: fullUrl,
          baseURL: this.baseURL,
          error: error.message,
          errorName: error.name,
          errorStack: error.stack,
          requestData: data,
          platform: Platform.OS,
        });
        throw networkError;
      }
      throw error;
    }
  }

  async put<T = any>(url: string, data?: any, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    const headers = await this.getHeaders(config?.headers);
    const isFormData = data instanceof FormData;
    if (isFormData && headers['Content-Type']) {
      delete headers['Content-Type'];
    }

    this.logRequest('PUT', fullUrl, {data});

    try {
      const response = await fetch(fullUrl, {
        method: 'PUT',
        headers,
        body: isFormData ? data : data ? JSON.stringify(data) : undefined,
      });

      return this.handleResponse<T>(response, url, 'PUT');
    } catch (error: any) {
      // Handle network errors (connection refused, timeout, etc.)
      if (error.message === 'Network request failed' || error.name === 'TypeError') {
        const networkError: any = new Error(
          `Unable to connect to server. Please check your internet connection and try again.`,
        );
        networkError.isNetworkError = true;
        networkError.originalError = error;
        console.error('[API] Network error (PUT):', {
          url: fullUrl,
          baseURL: this.baseURL,
          error: error.message,
          errorName: error.name,
          stack: error.stack,
          requestData: data,
        });
        throw networkError;
      }
      throw error;
    }
  }

  async patch<T = any>(url: string, data?: any, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    const headers = await this.getHeaders(config?.headers);
    const isFormData = data instanceof FormData;
    if (isFormData && headers['Content-Type']) {
      delete headers['Content-Type'];
    }

    this.logRequest('PATCH', fullUrl, {data});

    try {
      const response = await fetch(fullUrl, {
        method: 'PATCH',
        headers,
        body: isFormData ? data : data ? JSON.stringify(data) : undefined,
      });

      return this.handleResponse<T>(response, url, 'PATCH');
    } catch (error: any) {
      // Handle network errors (connection refused, timeout, etc.)
      if (error.message === 'Network request failed' || error.name === 'TypeError') {
        const networkError: any = new Error(
          `Unable to connect to server. Please check your internet connection and try again.`,
        );
        networkError.isNetworkError = true;
        networkError.originalError = error;
        console.error('[API] Network error (PATCH):', {
          url: fullUrl,
          baseURL: this.baseURL,
          error: error.message,
          errorName: error.name,
          stack: error.stack,
          requestData: data,
        });
        throw networkError;
      }
      throw error;
    }
  }

  async delete<T = any>(url: string, data?: any, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    const headers = await this.getHeaders(config?.headers);
    const isFormData = data instanceof FormData;
    if (isFormData && headers['Content-Type']) {
      delete headers['Content-Type'];
    }

    this.logRequest('DELETE', fullUrl, {data});

    try {
      const response = await fetch(fullUrl, {
        method: 'DELETE',
        headers,
        body: isFormData ? data : data ? JSON.stringify(data) : undefined,
      });

      return this.handleResponse<T>(response, url, 'DELETE');
    } catch (error: any) {
      // Handle network errors (connection refused, timeout, etc.)
      if (error.message === 'Network request failed' || error.name === 'TypeError') {
        const networkError: any = new Error(
          `Unable to connect to server. Please check your internet connection and try again.`,
        );
        networkError.isNetworkError = true;
        networkError.originalError = error;
        console.error('[API] Network error (DELETE):', {
          url: fullUrl,
          baseURL: this.baseURL,
          error: error.message,
          errorName: error.name,
          stack: error.stack,
          requestData: data,
        });
        throw networkError;
      }
      throw error;
    }
  }
}

export const api = new ApiClient(API_BASE_URL);
export default api;
