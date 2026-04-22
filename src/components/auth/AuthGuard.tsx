"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/src/store/useAuthStore";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuthStore((state) => state);
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Check if user is not authenticated and is trying to access a private route
    const isAuthRoute = pathname.startsWith("/auth");
    
    if (!token && !isAuthRoute) {
      router.replace("/auth/login");
    }

    // Example of Role Guarding later on:
    // if (token && user?.role === 'Candidate' && pathname.startsWith('/jobs/create')) {
    //   router.replace("/");
    // }

  }, [token, user, pathname, router, mounted]);

  if (!mounted) {
    return null; // Prevents hydration errors while waiting for Zustand
  }

  // If we are not on an auth route and no token, render nothing while redirecting
  if (!token && !pathname.startsWith("/auth")) {
    return null;
  }

  return <>{children}</>;
}
