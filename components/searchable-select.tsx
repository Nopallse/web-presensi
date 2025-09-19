"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Check, ChevronsUpDown, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchableSelectProps {
  label: string
  placeholder: string
  value: string
  onValueChange: (value: string) => void
  onSearch: (query: string) => Promise<any[]>
  getOptionValue: (option: any) => string
  getOptionLabel: (option: any) => string
  getOptionDescription?: (option: any) => string
  required?: boolean
  disabled?: boolean
  className?: string
  triggerInitialLoad?: boolean
}

export function SearchableSelect({
  label,
  placeholder,
  value,
  onValueChange,
  onSearch,
  getOptionValue,
  getOptionLabel,
  getOptionDescription,
  required = false,
  disabled = false,
  className,
  triggerInitialLoad = false
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedOption, setSelectedOption] = useState<any | null>(null)
  const [hasInitialLoad, setHasInitialLoad] = useState(false)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const onSearchRef = useRef(onSearch)
  const lastSearchQueryRef = useRef<string>("")

  // Update ref when onSearch prop changes
  useEffect(() => {
    onSearchRef.current = onSearch
  }, [onSearch])

  // Memoized search function to prevent excessive API calls
  const performSearch = useCallback(async (query: string) => {
    // Prevent duplicate searches
    if (lastSearchQueryRef.current === query && query !== "") {
      return
    }
    
    lastSearchQueryRef.current = query
    setLoading(true)
    try {
      const results = await onSearchRef.current(query)
      setOptions(results)
      if (query === "") {
        setHasInitialLoad(true)
      }
    } catch (error) {
      console.error("Search error:", error)
      setOptions([])
    } finally {
      setLoading(false)
    }
  }, []) // No dependencies to prevent recreation

  // Initial load when dropdown opens or triggered externally
  useEffect(() => {
    if ((open && !hasInitialLoad) || (triggerInitialLoad && !hasInitialLoad)) {
      performSearch("")
    }
  }, [open, hasInitialLoad, triggerInitialLoad])

  // Debounced search on user input
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    
    // Only search if user types something and initial load is done
    if (searchQuery.trim().length > 0 && hasInitialLoad) {
      searchTimeoutRef.current = setTimeout(() => {
        performSearch(searchQuery)
      }, 500)
    }
    
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchQuery]) // Only depend on searchQuery

  // Update selected option when value changes
  useEffect(() => {
    if (value && options.length > 0) {
      const option = options.find(opt => getOptionValue(opt) === value)
      setSelectedOption(option || null)
    } else if (!value) {
      setSelectedOption(null)
    }
  }, [value, options, getOptionValue])

  const handleSelect = (option: any) => {
    const optionValue = getOptionValue(option)
    setSelectedOption(option)
    onValueChange(optionValue)
    setOpen(false)
    setSearchQuery("")
  }

  const handleClear = () => {
    setSelectedOption(null)
    onValueChange("")
    setSearchQuery("")
    setOptions([])
    setHasInitialLoad(false)
    lastSearchQueryRef.current = ""
  }

  // Reset state when disabled or value cleared externally or when triggerInitialLoad changes
  useEffect(() => {
    if (disabled) {
      setOptions([])
      setHasInitialLoad(false)
      setSearchQuery("")
      lastSearchQueryRef.current = ""
    }
  }, [disabled])

  // Reset when triggerInitialLoad becomes false (dialog closed)
  useEffect(() => {
    if (!triggerInitialLoad) {
      setOptions([])
      setHasInitialLoad(false)
      setSearchQuery("")
      lastSearchQueryRef.current = ""
    }
  }, [triggerInitialLoad])

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={label.toLowerCase().replace(/\s+/g, '-')}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={label.toLowerCase().replace(/\s+/g, '-')}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled}
          >
            <span className="truncate">
              {selectedOption ? getOptionLabel(selectedOption) : placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={`Cari ${label.toLowerCase()}...`}
              value={searchQuery}
              onValueChange={setSearchQuery}
              className="border-none focus:ring-0"
            />
            
            <CommandList>
              {loading && (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2 text-sm">Mencari...</span>
                </div>
              )}
              
              {!loading && options.length === 0 && (
                <CommandEmpty>Tidak ada hasil ditemukan</CommandEmpty>
              )}

              {!loading && options.length > 0 && (
                <CommandGroup>
                  {selectedOption && (
                    <CommandItem
                      key="clear-selection"
                      onSelect={handleClear}
                      className="text-muted-foreground"
                    >
                      <span>Hapus pilihan</span>
                    </CommandItem>
                  )}
                  
                  {options.map((option, index) => {
                    const optionValue = getOptionValue(option)
                    const optionLabel = getOptionLabel(option)
                    const optionDescription = getOptionDescription?.(option)
                    
                    return (
                      <CommandItem
                        key={`${optionValue}-${index}`}
                        value={optionValue}
                        onSelect={() => handleSelect(option)}
                        className="flex items-center justify-between"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{optionLabel}</div>
                          {optionDescription && (
                            <div className="text-xs text-muted-foreground truncate">
                              {optionDescription}
                            </div>
                          )}
                        </div>
                        
                        <Check
                          className={cn(
                            "ml-2 h-4 w-4",
                            value === optionValue ? "opacity-100" : "opacity-0"
                          )}
                        />
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      
      {/* Hidden input for form validation */}
      <input
        type="hidden"
        name={label.toLowerCase().replace(/\s+/g, '-')}
        value={value}
        required={required}
      />
    </div>
  )
}
