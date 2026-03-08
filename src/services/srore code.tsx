


// ➜  ~ git:(main) ✗ ipconfig getifaddr en0
// 192.168.101.70
// login user admin

import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import Toast from 'react-native-toast-message';
import i18n from '../i18n';

// API Base URL Configuration
const getBaseURL = () => {
  if (Platform.OS === 'android') {
    // Android emulator - use 10.0.2.2 to access host machine
    // For physical device, use your computer's IP: http://192.168.101.70:7777
    return 'http://localhost:7777';
  } else {
    // iOS simulator
    return 'http://localhost:7777';
  }
};

export const API_BASE_URL = getBaseURL();

// Create an axios-like API using fetch (works better on React Native)
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async getHeaders(customHeaders?: Record<string, string>) {
    const token = await AsyncStorage.getItem('token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...customHeaders,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async handleResponse<T>(response: Response, url: string): Promise<any> {
    console.log(`[API] ${response.status} ${url}`);
    
    let data: T | null = null;
    
    // Clone response first so we can try multiple methods
    const clonedResponse = response.clone();
    
    // Method 1: Try reading with stream reader (handles chunked encoding)
    if (clonedResponse.body) {
      try {
        console.log('[API] Trying to read response body with stream reader...');
        const reader = clonedResponse.body.getReader();
        const decoder = new TextDecoder();
        let chunks = '';
        
        while (true) {
          const {done, value} = await reader.read();
          if (done) break;
          if (value) {
            chunks += decoder.decode(value, {stream: true});
          }
        }
        
        // Decode final chunk
        chunks += decoder.decode();
        
        console.log(`[API] Stream reader - chunks length: ${chunks.length}`);
        if (chunks.length > 0) {
          console.log('[API] Stream reader - first 200 chars:', chunks.substring(0, 200));
        }
        
        if (chunks && chunks.trim() !== '') {
          data = JSON.parse(chunks) as T;
          console.log('[API] ✅ Successfully parsed from stream reader');
        } else {
          console.warn('[API] Stream reader returned empty chunks');
        }
      } catch (streamError: any) {
        console.warn('[API] Stream reader failed:', streamError.message);
      }
    }
    
    // Method 2: Try response.json() if stream reader didn't work
    if (!data) {
      try {
        console.log('[API] Trying response.json()...');
        const anotherClone = response.clone();
        data = await anotherClone.json() as T;
        console.log('[API] ✅ Successfully parsed with response.json()');
      } catch (jsonError: any) {
        console.warn('[API] response.json() failed:', jsonError.message);
      }
    }
    
    // Method 3: Try response.text() as last resort
    if (!data) {
      try {
        console.log('[API] Trying response.text()...');
        const textClone = response.clone();
        const text = await textClone.text();
        console.log(`[API] Response text length: ${text.length}`);
        
        if (text && text.trim() !== '') {
          data = JSON.parse(text) as T;
          console.log('[API] ✅ Successfully parsed from text');
        } else {
          console.warn('[API] Response text is empty');
        }
      } catch (textError: any) {
        console.error('[API] response.text() failed:', textError.message);
      }
    }
    
    if (!response.ok) {
      let errorData: any = data || {message: response.statusText};
      
      const message = errorData?.message || `Request failed with status ${response.status}`;
      Toast.show({
        type: 'error',
        text1: i18n.t('common.toast.requestFailedTitle'),
        text2: message,
      });
      
      // Create axios-like error object
      const error: any = new Error(message);
      error.response = {
        status: response.status,
        data: errorData,
        headers: response.headers,
      };
      throw error;
    }

    if (!data) {
      console.error('[API] ❌ All methods failed to read response body');
      console.error('[API] Response status:', response.status);
      const headerEntries: [string, string][] = [];
      response.headers.forEach((value, key) => {
        headerEntries.push([key, value]);
      });
      console.error('[API] Response headers:', JSON.stringify(headerEntries));
      console.error('[API] This is likely a React Native fetch issue with chunked encoding');
      
      // Return empty data structure instead of throwing to prevent app crash
      return {
        data: {} as T,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        config: {url},
      };
    }

    // Log success
    if (data && typeof data === 'object') {
      console.log('[API] ✅ Final data keys:', Object.keys(data));
    }

    // Return axios-like response object
    return {
      data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      config: {url},
    };
  }

  async get<T = any>(url: string, config?: {params?: Record<string, any>}) {
    let fullUrl = `${this.baseURL}${url}`;
    
    // Add query params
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

    console.log(`[API] GET ${fullUrl}`);

    const headers = await this.getHeaders();
    
    try {
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers,
        // Add these to help with chunked responses
        cache: 'no-store',
        credentials: 'omit',
      });

      return this.handleResponse<T>(response, url);
    } catch (fetchError: any) {
      console.error('[API] Fetch error:', fetchError);
      throw fetchError;
    }
  }

  async post<T = any>(url: string, data?: any, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    console.log(`[API] POST ${fullUrl}`, data);

    const headers = await this.getHeaders();
    const response = await fetch(fullUrl, {
      method: 'POST',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response, url);
  }

  async put<T = any>(url: string, data?: any, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    console.log(`[API] PUT ${fullUrl}`, data);

    const headers = await this.getHeaders();
    const response = await fetch(fullUrl, {
      method: 'PUT',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response, url);
  }

  async delete<T = any>(url: string, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    console.log(`[API] DELETE ${fullUrl}`);

    const headers = await this.getHeaders();
    const response = await fetch(fullUrl, {
      method: 'DELETE',
      headers,
    });

    return this.handleResponse<T>(response, url);
  }

  async patch<T = any>(url: string, data?: any, config?: any) {
    const fullUrl = `${this.baseURL}${url}`;
    console.log(`[API] PATCH ${fullUrl}`, data);

    const headers = await this.getHeaders();
    const response = await fetch(fullUrl, {
      method: 'PATCH',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response, url);
  }
}

// Create API instance
export const api = new ApiClient(API_BASE_URL);

// For backward compatibility, create axios-like interface
export default api;


