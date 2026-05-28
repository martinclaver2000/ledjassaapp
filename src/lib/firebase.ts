/**
 * Mock firebase library to completely avoid Firebase dependencies and server connection,
 * storing everything locally in the browser's LocalStorage.
 */

export const db = {};
export const auth = {};

export const googleProvider = {};
export const facebookProvider = {};
export const appleProvider = {};

export const signInWithGoogle = async () => {
  return { user: { uid: 'mock_google_user', displayName: 'Google User', email: 'google@user.com' } };
};

export const signInWithFacebook = async () => {
  return { user: { uid: 'mock_facebook_user', displayName: 'Facebook User', email: 'facebook@user.com' } };
};

export const signInWithApple = async () => {
  return { user: { uid: 'mock_apple_user', displayName: 'Apple User', email: 'apple@user.com' } };
};

export const logOut = async () => {
  return true;
};
