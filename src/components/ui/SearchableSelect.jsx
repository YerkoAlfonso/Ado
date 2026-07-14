import { useState, useRef, useEffect, useMemo } from 'react'
import { Search, X, Check } from 'lucide-react'

export default function SearchableSelect({ options, value, onChange, placeholder, searchPlaceholder, displayLabel, displaySearch, filterKey }) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const inputRef = useRef(null)
  const containerRef = useRef(null)

  const selected = options.find(o => o.id === value)

  const filtered = useMemo(() => {
    if (!search) return options
    const s = search.toLowerCase()
    return options.filter(o => {
      const searchText = displaySearch ? displaySearch(o).toLowerCase() : (displayLabel ? displayLabel(o).toLowerCase() : '')
      return searchText.includes(s)
    })
  }, [options, search, displaySearch, displayLabel])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleToggle = () => {
    setIsOpen(v => !v)
    setSearch('')
  }

  const handleSelect = (opt) => {
    onChange(opt.id)
    setIsOpen(false)
    setSearch('')
  }

  return (
    <div ref={containerRef} className="relative">
      <div
        onClick={handleToggle}
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm cursor-pointer flex items-center justify-between bg-white hover:border-gray-400 transition-colors"
      >
        {selected ? (
          <span className="text-gray-900">{displayLabel ? displayLabel(selected) : selected.name}</span>
        ) : (
          <span className="text-gray-400">{placeholder || 'Seleccionar...'}</span>
        )}
        <div className="flex items-center gap-1">
          {value && (
            <button
              onClick={(e) => { e.stopPropagation(); onChange(''); setSearch('') }}
              className="p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
          <svg className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 flex flex-col">
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 px-2 py-1.5 bg-gray-50 rounded-md">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={searchPlaceholder || 'Buscar...'}
                className="bg-transparent outline-none text-sm text-gray-700 w-full placeholder:text-gray-400"
              />
            </div>
          </div>
          <div className="overflow-y-auto flex-1">
            {filtered.length === 0 ? (
              <p className="px-4 py-6 text-sm text-gray-400 text-center">Sin resultados</p>
            ) : (
              filtered.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => handleSelect(opt)}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left hover:bg-indigo-50 transition-colors"
                >
                  <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${value === opt.id ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'}`}>
                    {value === opt.id && <Check size={10} className="text-white" />}
                  </span>
                  <span className="text-gray-700">{displayLabel ? displayLabel(opt) : opt.name}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
