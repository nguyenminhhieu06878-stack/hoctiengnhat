'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const userData = localStorage.getItem('user');
        const isAuthenticated = userData && userData !== 'undefined' && userData !== 'null';
        
        // Public routes that don't require authentication
        const publicRoutes = ['/login', '/register'];
        const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

        if (!isAuthenticated && !isPublicRoute) {
          // Not authenticated and trying to access protected route
          router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
        } else if (isAuthenticated && isPublicRoute) {
          // Authenticated and trying to access login/register
          router.push('/');
        } else {
          setIsChecking(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setIsChecking(false);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // Show loading state while checking authentication
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Đang tải...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
