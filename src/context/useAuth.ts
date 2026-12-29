// Who is signed in, and the sign-in/out actions. Use inside <AuthProvider>.
import { useContext } from 'react';
import type { AuthContextType } from '../types/auth';
import { AuthContext } from './authContextObject';

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error(
      '[useAuth] must be called inside an <AuthProvider> component. ' +
      'Ensure AuthProvider wraps your application in main.tsx.'
    );
  }
  return context;
}
