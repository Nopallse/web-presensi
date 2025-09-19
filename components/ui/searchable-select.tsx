"use client"

import React, { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Check, ChevronDown, Search, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface Option {
  value: string
  label: string
  description?: string
}

interface SearchableSelectProps {
  label: string
  placeholder?: string
  value?: string
  onValueChange: (value: string) => void
  searchFunction: (query: string) => Promise<Option[]>
  required?: boolean
  disabled?: boolean
  className?: string
  id?: string
}

export function SearchableSelect({
  label,
  placeholder = "Pilih atau ketik untuk mencari...",
  value,
  onValueChange,
  searchFunction,
  required = false,
  disabled = false,
  className,
  id
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [options, setOptions] = useState<Option[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedOption, setSelectedOption] = useState<Option | null>(null)
  
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Search options when query changes
  useEffect(() => {
    const searchOptions = async () => {
      if (searchQuery.trim().length < 2) {
        setOptions([])
        return
      }

      setLoading(true)
      try {
        const results = await searchFunction(searchQuery)
        setOptions(results)
      } catch (error) {
        console.error("Search error:", error)
        setOptions([])
      } finally {
        setLoading(false)
      }
    }

    const debounceTimer = setTimeout(searchOptions, 300)
    return () => clearTimeout(debounceTimer)
  }, [searchQuery, searchFunction])

  // Update selected option when value changes
  useEffect(() => {
    if (value) {
      const option = options.find(opt => opt.value === value)
      if (option) {
        setSelectedOption(option)
      } else {
        // If value is set but not in current options, create a placeholder option
        setSelectedOption({ value, label: value })
      }
    } else {
      setSelectedOption(null)
    }
  }, [value, options])

  const handleSelect = (option: Option) => {
    setSelectedOption(option)
    onValueChange(option.value)
    setIsOpen(false)
    setSearchQuery("")
  }

  const handleClear = () => {
    setSelectedOption(null)
    onValueChange("")
    setSearchQuery("")
  }

  const handleInputFocus = () => {
    setIsOpen(true)
    if (selectedOption) {
      setSearchQuery(selectedOption.label)
    }
  }

  return (
    <div className={cn("space-y-2", className)} ref={dropdownRef}>
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      
      <div className="relative">
        <div className="relative">
          <Input
            ref={inputRef}
            id={id}
            type="text"
            placeholder={selectedOption ? selectedOption.label : placeholder}
            value={isOpen ? searchQuery : (selectedOption?.label || "")}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={handleInputFocus}
            disabled={disabled}
            className="pr-20"
            required={required}
          />
          
          <div className="absolute inset-y-0 right-0 flex items-center">
            {selectedOption && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-full px-2 hover:bg-transparent"
                onClick={handleClear}
                disabled={disabled}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
            
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-full px-2 hover:bg-transparent"
              onClick={() => setIsOpen(!isOpen)}
              disabled={disabled}
            >
              <ChevronDown className={cn(
                "h-4 w-4 transition-transform",
                isOpen && "rotate-180"
              )} />
            </Button>
          </div>
        </div>

        {isOpen && (
          <Card className="absolute z-50 w-full mt-1 max-h-60 overflow-auto">
            <CardContent className="p-0">
              {loading && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  <span className="text-sm text-muted-foreground">Mencari...</span>
                </div>
              )}
              
              {!loading && searchQuery.trim().length < 2 && (
                <div className="flex items-center justify-center py-4">
                  <Search className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Ketik minimal 2 karakter untuk mencari
                  </span>
                </div>
              )}
              
              {!loading && searchQuery.trim().length >= 2 && options.length === 0 && (
                <div className="flex items-center justify-center py-4">
                  <span className="text-sm text-muted-foreground">
                    Tidak ada hasil ditemukan
                  </span>
                </div>
              )}
              
              {!loading && options.length > 0 && (
                <div className="py-1">
                  {options.map((option) => (
                    <div
                      key={option.value}
                      className={cn(
                        "flex items-center px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors",
                        selectedOption?.value === option.value && "bg-muted"
                      )}
                      onClick={() => handleSelect(option)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {option.label}
                        </div>
                        {option.description && (
                          <div className="text-xs text-muted-foreground truncate">
                            {option.description}
                          </div>
                        )}
                      </div>
                      {selectedOption?.value === option.value && (
                        <Check className="h-4 w-4 text-primary ml-2" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
