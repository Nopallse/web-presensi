"use client"

import { SearchableSelect } from "@/components/searchable-select"

type Option = {
	value: string
	label: string
	description?: string
}

interface ReactSelectWrapperProps {
	label: string
	placeholder?: string
	value: string
	onValueChange: (value: string) => void
	onSearch: (query: string) => Promise<Option[]>
	defaultOptions?: Option[]
	required?: boolean
	disabled?: boolean
	className?: string
	triggerInitialLoad?: boolean
}

export function ReactSelectWrapper({
	label,
	placeholder = "Pilih...",
	value,
	onValueChange,
	onSearch,
	defaultOptions = [],
	required = false,
	disabled = false,
	className,
	triggerInitialLoad = false,
}: ReactSelectWrapperProps) {
	// Gabungkan defaultOptions saat query kosong untuk menampilkan opsi awal
	const mergedSearch = async (query: string): Promise<Option[]> => {
		const trimmed = query.trim()
		if (trimmed.length === 0) {
			return defaultOptions
		}
		const results = await onSearch(query)
		// Pastikan unik berdasarkan value
		const map = new Map<string, Option>()
		for (const opt of results) map.set(opt.value, opt)
		return Array.from(map.values())
	}

	return (
		<SearchableSelect
			label={label}
			placeholder={placeholder || "Pilih..."}
			value={value}
			onValueChange={onValueChange}
			onSearch={mergedSearch}
			getOptionValue={(o) => o.value}
			getOptionLabel={(o) => o.label}
			getOptionDescription={(o) => o.description || ""}
			required={required}
			disabled={disabled}
			className={className}
			triggerInitialLoad={triggerInitialLoad || defaultOptions.length > 0}
		/>
	)
}





