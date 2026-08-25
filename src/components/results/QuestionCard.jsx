import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

export default function QuestionCard({ question, selectedValue, onSelect }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className={`bg-white rounded-xl border p-5 transition-all ${
      selectedValue !== undefined ? 'border-indigo-300 ring-1 ring-indigo-200' : 'border-gray-200'
    }`}>
      <div className="flex items-start gap-2 mb-2">
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700 shrink-0">
          {question.code}
        </span>
        <h4 className="text-sm font-medium text-gray-900">{question.title}</h4>
      </div>

      {question.description && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mb-3"
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {expanded ? 'Ocultar descripción' : 'Ver descripción'}
        </button>
      )}

      {expanded && question.description && (
        <p className="text-sm text-gray-600 mb-4 pl-2 border-l-2 border-gray-200 italic">
          {question.description}
        </p>
      )}

      <div className="space-y-1.5">
        {[...question.options].sort((a, b) => a.value - b.value).map(option => {
          const isSelected = selectedValue === option.value
          return (
            <button
              key={option.value}
              onClick={() => onSelect(question.questionId, option.value)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-all ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-900 font-medium'
                  : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 hover:bg-gray-100'
              }`}
            >
              <span className="font-mono text-xs mr-2 opacity-60">{option.value}</span>
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
