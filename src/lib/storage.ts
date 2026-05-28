import { MOCK_PRODUCTS, MOCK_USERS, type Product, type User } from '../types';

// Storage keys
const PRODUCTS_KEY = 'ledjassa_local_products_v1';
const USERS_KEY = 'ledjassa_local_users_v1';

/**
 * Initialize products in localStorage using initial seeds from types.ts if empty.
 */
export const getStoredProducts = (): Product[] => {
  if (typeof window === 'undefined') return MOCK_PRODUCTS;
  
  const saved = localStorage.getItem(PRODUCTS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Error parsing local products:', e);
    }
  }
  
  // Seed initial products
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(MOCK_PRODUCTS));
  return MOCK_PRODUCTS;
};

/**
 * Save products to localStorage.
 */
export const saveProducts = (products: Product[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
};

/**
 * Create/Add a new product locally and persist it.
 */
export const addProduct = (product: Product): Product[] => {
  const current = getStoredProducts();
  const updated = [product, ...current];
  saveProducts(updated);
  return updated;
};

/**
 * Initialize users in localStorage using initial seeds from types.ts if empty.
 */
export const getStoredUsers = (): User[] => {
  if (typeof window === 'undefined') return MOCK_USERS;
  
  const saved = localStorage.getItem(USERS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Error parsing local users:', e);
    }
  }
  
  // Seed initial users
  localStorage.setItem(USERS_KEY, JSON.stringify(MOCK_USERS));
  return MOCK_USERS;
};

/**
 * Save users list to localStorage.
 */
export const saveUsers = (users: User[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

/**
 * Create or register a new user locally.
 */
export const addUser = (user: User): User[] => {
  const current = getStoredUsers();
  // Prevent duplicate id
  const filtered = current.filter(u => u.id !== user.id && u.email !== user.email && u.phone !== user.phone);
  const updated = [user, ...filtered];
  saveUsers(updated);
  return updated;
};

/**
 * Authenticate/find user locally by email/phone & password.
 */
export const findUserByEmail = (email: string): User | undefined => {
  const users = getStoredUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
};

export const findUserByPhone = (phone: string): User | undefined => {
  const users = getStoredUsers();
  // Normalize comparisons
  const normalizedPhone = phone.replace(/\D/g, '');
  return users.find(u => {
    const uPhone = u.phone ? u.phone.replace(/\D/g, '') : '';
    return uPhone.includes(normalizedPhone) || normalizedPhone.includes(uPhone);
  });
};
