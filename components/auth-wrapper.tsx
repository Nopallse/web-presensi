"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { AuthService } from "@/lib/api-client"
import { TokenErrorBoundary } from "./token-error-boundary"

interface AuthWrapperProps {
  children: React.ReactNode
  requireSuperAdmin?: boolean
}

export function AuthWrapper({ children, requireSuperAdmin = false }: AuthWrapperProps) {
  const [isChecking, setIsChecking] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    console.log('AuthWrapper: Checking auth for pathname:', pathname)
    
    // Public routes that don't require authentication
    const publicRoutes = ['/login']
    
    if (publicRoutes.includes(pathname)) {
      console.log('AuthWrapper: Public route, skipping auth check')
      setIsChecking(false)
      return
    }

    // Check if user is authenticated
    const isAuthenticated = AuthService.isAuthenticated()
    console.log('AuthWrapper: Is authenticated?', isAuthenticated)
    
    if (!isAuthenticated) {
      console.log('AuthWrapper: Not authenticated, redirecting to login')
      router.replace('/login')
      setIsChecking(false)
      return
    }

    // Check if super admin is required
    if (requireSuperAdmin) {
      const user = AuthService.getCurrentUser()
      if (!user || user.level !== "1") {
        console.log('AuthWrapper: Not a super admin, redirecting to dashboard')
        router.replace('/dashboard')
        setIsChecking(false)
        return
      }
    }

    console.log('AuthWrapper: Authenticated, showing content')
    setIsChecking(false)
  }, [pathname, router])

  console.log('AuthWrapper: isChecking =', isChecking, 'pathname =', pathname)

  // Show loading while checking auth
  if (isChecking) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          <span>Memeriksa autentikasi...</span>
        </div>
      </div>
    )
  }

  return (
    <TokenErrorBoundary>
      {children}
    </TokenErrorBoundary>
  )
}
