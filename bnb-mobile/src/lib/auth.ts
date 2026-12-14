/**
 * Hearth Mobile Authentication Service
 * Backend API-based authentication with JWT tokens stored in SecureStore
 */

import { apiClient, tokenStorage, ApiResponse } from './api-client';

export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  role: 'client' | 'host' | 'super_admin';
  auth_provider?: string;
  is_verified?: boolean;
  profile_picture_url?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  name: string;
  role?: 'CLIENT' | 'HOST';
  phone?: string;
}

export interface GoogleAuthData {
  idToken: string;
}

/**
 * Authentication Service
 */
export const authService = {
  /**
   * Login with email and password
   * Uses mobile-specific endpoint that returns tokens in JSON
   */
  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthSession>> {
    try {
      const response = await apiClient.post<any>(
        '/auth/mobile/login',
        credentials // No mobile_client flag needed - endpoint is explicitly mobile
      );

      // Backend returns flat object, not wrapped in {success, data}
      const result = response.data;

      if (result && result.user) {
        const accessToken = result.accessToken || result.token;
        const refreshToken = result.refreshToken;

        await tokenStorage.setToken(accessToken);
        if (refreshToken) {
          await tokenStorage.setRefreshToken(refreshToken);
        }

        return {
          success: true,
          data: {
            user: result.user,
            accessToken,
            refreshToken,
          },
        };
      }

      return {
        success: false,
        error: result.message || 'Login failed',
        code: 'LOGIN_ERROR',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Login failed',
        code: error.response?.data?.code || 'LOGIN_ERROR',
      };
    }
  },

  /**
   * Sign up with email and password
   * Uses mobile-specific endpoint that returns tokens in JSON
   */
  async signup(data: SignupData): Promise<ApiResponse<AuthSession>> {
    try {
      const response = await apiClient.post<any>(
        '/auth/mobile/signup',
        data // No mobile_client flag needed - endpoint is explicitly mobile
      );

      // Backend returns flat object, not wrapped in {success, data}
      const result = response.data;

      if (result && result.user) {
        const accessToken = result.accessToken || result.token;
        const refreshToken = result.refreshToken;

        await tokenStorage.setToken(accessToken);
        if (refreshToken) {
          await tokenStorage.setRefreshToken(refreshToken);
        }

        return {
          success: true,
          data: {
            user: result.user,
            accessToken,
            refreshToken,
          },
        };
      }

      return {
        success: false,
        error: result.message || 'Signup failed',
        code: 'SIGNUP_ERROR',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Signup failed',
        code: error.response?.data?.code || 'SIGNUP_ERROR',
      };
    }
  },

  /**
   * Google OAuth sign-in
   * Uses mobile-specific endpoint that returns tokens in JSON
   */
  async googleAuth(data: GoogleAuthData): Promise<ApiResponse<AuthSession>> {
    try {
      const response = await apiClient.post<any>(
        '/oauth/mobile/google',
        data
      );

      // Backend returns flat object with success flag
      const result = response.data;

      if (result && result.user) {
        const accessToken = result.accessToken || result.token;
        const refreshToken = result.refreshToken;

        await tokenStorage.setToken(accessToken);
        if (refreshToken) {
          await tokenStorage.setRefreshToken(refreshToken);
        }

        return {
          success: true,
          data: {
            user: result.user,
            accessToken,
            refreshToken,
          },
        };
      }

      return {
        success: false,
        error: result.message || 'Google sign-in failed',
        code: 'OAUTH_ERROR',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Google sign-in failed',
        code: error.response?.data?.code || 'OAUTH_ERROR',
      };
    }
  },

  /**
   * Request phone OTP
   */
  async requestPhoneOtp(phone: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<ApiResponse<{ message: string }>>(
        '/auth/mobile/phone/request-otp',
        { phone }
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to send OTP',
        code: error.response?.data?.code || 'OTP_REQUEST_ERROR',
      };
    }
  },

  /**
   * Verify phone OTP
   */
  async verifyPhoneOtp(phone: string, otp: string): Promise<ApiResponse<AuthSession>> {
    try {
      const response = await apiClient.post<ApiResponse<AuthSession>>(
        '/auth/mobile/phone/verify',
        { phone, otp }
      );

      if (response.data.success && response.data.data) {
        const { accessToken, refreshToken, user } = response.data.data;
        await tokenStorage.setToken(accessToken);
        if (refreshToken) {
          await tokenStorage.setRefreshToken(refreshToken);
        }
      }

      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message || 'OTP verification failed',
        code: error.response?.data?.code || 'OTP_VERIFY_ERROR',
      };
    }
  },

  /**
   * Request email OTP
   */
  async requestEmailOtp(email: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<ApiResponse<{ message: string }>>(
        '/auth/mobile/email/request-otp',
        { email }
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to send OTP',
        code: error.response?.data?.code || 'OTP_REQUEST_ERROR',
      };
    }
  },

  /**
   * Verify email OTP
   */
  async verifyEmailOtp(email: string, otp: string): Promise<ApiResponse<AuthSession>> {
    try {
      const response = await apiClient.post<ApiResponse<AuthSession>>(
        '/auth/mobile/email/verify',
        { email, otp }
      );

      if (response.data.success && response.data.data) {
        const { accessToken, refreshToken, user } = response.data.data;
        await tokenStorage.setToken(accessToken);
        if (refreshToken) {
          await tokenStorage.setRefreshToken(refreshToken);
        }
      }

      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message || 'OTP verification failed',
        code: error.response?.data?.code || 'OTP_VERIFY_ERROR',
      };
    }
  },

  /**
   * Forgot password - request reset email
   */
  async forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<ApiResponse<{ message: string }>>(
        '/auth/mobile/forgot-password',
        { email }
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to send reset email',
        code: error.response?.data?.code || 'FORGOT_PASSWORD_ERROR',
      };
    }
  },

  /**
   * Reset password with token
   */
  async resetPassword(
    token: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<ApiResponse<{ message: string }>>(
        '/auth/mobile/reset-password',
        { token, newPassword, confirmPassword }
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to reset password',
        code: error.response?.data?.code || 'RESET_PASSWORD_ERROR',
      };
    }
  },

  /**
   * Change password (authenticated)
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<ApiResponse<{ message: string }>>(
        '/auth/change-password',
        { currentPassword, newPassword }
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to change password',
        code: error.response?.data?.code || 'CHANGE_PASSWORD_ERROR',
      };
    }
  },

  /**
   * Get current user profile
   */
  async getProfile(): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.get<ApiResponse<User>>('/auth/me');
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to fetch profile',
        code: error.response?.data?.code || 'PROFILE_ERROR',
      };
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.patch<ApiResponse<User>>('/auth/profile', data);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to update profile',
        code: error.response?.data?.code || 'UPDATE_PROFILE_ERROR',
      };
    }
  },

  /**
   * Logout - clear tokens
   * Uses mobile-specific endpoint that handles token from request body
   */
  async logout(): Promise<ApiResponse<{ message: string }>> {
    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      const response = await apiClient.post<ApiResponse<{ message: string }>>(
        '/auth/mobile/logout',
        { refreshToken } // Mobile sends refresh token in body
      );
      await tokenStorage.clearTokens();
      return response.data;
    } catch (error: any) {
      // Always clear tokens even if API call fails
      await tokenStorage.clearTokens();
      return {
        success: true,
        data: { message: 'Logged out locally' },
      };
    }
  },

  /**
   * Check if user has a valid session
   */
  async validateSession(): Promise<boolean> {
    const token = await tokenStorage.getToken();
    if (!token) {
      return false;
    }

    const response = await this.getProfile();
    return response.success;
  },
};

export default authService;
