
"use client";

import { useEffect } from 'react';
import { initializeAuthListener } from '@/hooks/useAuthStore';

export function AuthInitializer() {
  useEffect(() => {
    const unsubscribe = initializeAuthListener();
    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, []);

  return null; // This component does not render anything
}
