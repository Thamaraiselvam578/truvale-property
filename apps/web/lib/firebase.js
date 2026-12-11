// Truevale Firebase Authentication Client
// Supports live Firebase Phone OTP (Free Tier) with graceful development fallback

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.apiKey !== 'your_api_key_here' &&
    firebaseConfig.projectId
);

let app;
let auth;

if (typeof window !== 'undefined') {
  try {
    if (isFirebaseConfigured) {
      app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      auth = getAuth(app);
    }
  } catch (err) {
    console.warn('[Truevale Firebase] SDK initialization warning:', err.message);
  }
}

let activeConfirmationResult = null;

/**
 * Initializes invisible reCAPTCHA verifier attached to container button/element
 */
export function setupRecaptcha(containerId = 'recaptcha-container') {
  if (typeof window === 'undefined' || !auth) return null;

  try {
    const el = document.getElementById(containerId);
    if (!el) return null;

    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch {
        // Safe clear
      }
      window.recaptchaVerifier = null;
    }

    window.recaptchaVerifier = new RecaptchaVerifier(auth, el, {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved
      },
      'expired-callback': () => {
        if (window.recaptchaVerifier) {
          try {
            window.recaptchaVerifier.clear();
          } catch {
            // Safe clear
          }
          window.recaptchaVerifier = null;
        }
      },
    });

    return window.recaptchaVerifier;
  } catch (err) {
    console.warn('[Truevale Firebase] Recaptcha setup notice:', err.message);
    return null;
  }
}

/**
 * Sends SMS verification code via Firebase Phone Auth or backend fallback
 */
export async function sendOtpToPhone(phoneNumber, containerId = 'recaptcha-container') {
  // Normalize Indian mobile number
  let cleanNumber = phoneNumber.trim().replace(/[\s-]/g, '');
  if (!cleanNumber.startsWith('+91')) {
    cleanNumber = cleanNumber.startsWith('91') ? `+${cleanNumber}` : `+91${cleanNumber}`;
  }

  // 1. If Firebase credentials are fully configured on client
  if (isFirebaseConfigured && auth && typeof window !== 'undefined') {
    try {
      const appVerifier = setupRecaptcha(containerId);
      if (appVerifier) {
        const confirmationResult = await signInWithPhoneNumber(auth, cleanNumber, appVerifier);
        activeConfirmationResult = confirmationResult;
        return {
          success: true,
          phone: cleanNumber,
          provider: 'firebase',
        };
      }
    } catch (firebaseErr) {
      console.warn('[Truevale Firebase] Live SMS notice, utilizing backend OTP verification:', firebaseErr.message);
    }
  }

  // 2. Direct secure SMS OTP dispatch
  const { apiClient } = await import('@/lib/api-client');
  await apiClient('/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ phone: cleanNumber }),
  });

  return {
    success: true,
    phone: cleanNumber,
    provider: 'sms-gateway',
  };
}

/**
 * Verifies entered 6-digit OTP code against Firebase or backend
 */
export async function confirmOtpCode(verificationCode, phone, role = 'BUYER_TENANT') {
  let cleanNumber = phone.trim().replace(/[\s-]/g, '');
  if (!cleanNumber.startsWith('+91')) {
    cleanNumber = cleanNumber.startsWith('91') ? `+${cleanNumber}` : `+91${cleanNumber}`;
  }

  let firebaseToken = null;

  // 1. If Firebase confirmation result is active
  if (activeConfirmationResult) {
    try {
      const userCredential = await activeConfirmationResult.confirm(verificationCode);
      firebaseToken = await userCredential.user.getIdToken();
    } catch (err) {
      console.warn('[Truevale Firebase] Confirmation verification error:', err.message);
      const isInvalid = err.message?.toLowerCase().includes('invalid') || err.message?.toLowerCase().includes('code');
      throw new Error(isInvalid ? 'The 6-digit verification code entered is invalid or expired.' : err.message);
    }
  }

  // 2. Synchronize and establish session with Truevale backend
  const { apiClient } = await import('@/lib/api-client');
  const res = await apiClient('/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({
      phone: cleanNumber,
      otp: verificationCode,
      role,
      firebaseIdToken: firebaseToken,
    }),
  });

  return res;
}

export { auth, isFirebaseConfigured };
