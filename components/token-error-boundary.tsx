"use client"

import { Component, ReactNode } from 'react'
import { ApiError, handleTokenError } from '@/lib/api-client'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  isRefreshing: boolean
}

export class TokenErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      isRefreshing: false
    }
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      isRefreshing: false
    }
  }

  async componentDidCatch(error: Error, errorInfo: any) {
    console.error('TokenErrorBoundary caught an error:', error, errorInfo)
    
    // Check if it's a token error
    if (error instanceof ApiError && error.code === 'TOKEN_EXPIRED') {
      this.setState({ isRefreshing: true })
      
      try {
        const refreshed = await handleTokenError(error)
        if (refreshed) {
          // Token refreshed successfully, reset error state
          this.setState({
            hasError: false,
            error: null,
            isRefreshing: false
          })
          return
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError)
      }
    }
    
    this.setState({ isRefreshing: false })
  }

  render() {
    if (this.state.isRefreshing) {
      return (
        <div className="flex h-screen w-full items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            <span>Memperbarui sesi...</span>
          </div>
        </div>
      )
    }

    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="flex h-screen w-full items-center justify-center">
          <div className="text-center">
            <h2 className="text-lg font-semibold text-red-600 mb-2">
              Terjadi Kesalahan
            </h2>
            <p className="text-gray-600 mb-4">
              {this.state.error?.message || 'Terjadi kesalahan yang tidak terduga'}
            </p>
            <button
              onClick={() => {
                this.setState({
                  hasError: false,
                  error: null,
                  isRefreshing: false
                })
              }}
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

