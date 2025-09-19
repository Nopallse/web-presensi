"use client"

import { useCallback } from 'react'
import { ApiError, handleTokenError } from '@/lib/api-client'

export const useTokenErrorHandler = () => {
  const handleError = useCallback(async (error: unknown) => {
    if (error instanceof ApiError && error.code === 'TOKEN_EXPIRED') {
      console.log('Token expired error detected, attempting refresh...')
      try {
        const refreshed = await handleTokenError(error)
        if (refreshed) {
          console.log('Token refreshed successfully, you can retry the operation')
          return { success: true, shouldRetry: true }
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError)
        return { success: false, shouldRetry: false }
      }
    }
    return { success: false, shouldRetry: false }
  }, [])

  const executeWithTokenRetry = useCallback(async <T>(
    apiCall: () => Promise<T>
  ): Promise<T> => {
    try {
      return await apiCall()
    } catch (error) {
      const result = await handleError(error)
      if (result.success && result.shouldRetry) {
        // Retry the API call after successful token refresh
        return await apiCall()
      }
      throw error
    }
  }, [handleError])

  return {
    handleError,
    executeWithTokenRetry
  }
}

