import { useState } from 'react'
import { SUGGESTED_SKILLS } from '../data/constants'

export default function SkillsInput({ value, onChange, max = 15 }) {
  const [text, setText] = useState('')

  function add(raw) {
    const skill = raw.trim().replace(/,+$/, '').trim()
    if (!skill || skill.length > 30 || value.length >= max) {
      setText('')
      return
    }
    const exists = value.some((v) => v.toLowerCase() === skill.toLowerCase())
    if (!exists) onChange([...value, skill])
    setText('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault() // stops Enter from submitting the whole form
      add(text)
    } else if (e.key === 'Backspace' && !text && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  const suggestions = SUGGESTED_SKILLS.filter(
    (s) => !value.some((v) => v.toLowerCase() === s.toLowerCase())
  ).slice(0, 6)

  return (
    <div>
      <div className="flex flex-wrap gap-2 rounded-lg border border-gray-300 bg-white p-2 focus-within:border-navy focus-within:ring-2 focus-within:ring-navy/20">
        {value.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 rounded-full bg-navy/10 px-3 py-1 text-xs font-semibold text-navy"
          >
            {skill}
            <button
              type="button"
              onClick={() => onChange(value.filter((s) => s !== skill))}
              className="text-navy/60 hover:text-red-600"
              aria-label={`Remove ${skill}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => add(text)}
          placeholder={value.length === 0 ? 'Type a skill and press Enter' : 'Add another...'}
          className="min-w-[140px] flex-1 border-0 bg-transparent px-1 py-1 text-sm focus:outline-none"
          disabled={value.length >= max}
        />
      </div>

      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-gray-500">Quick add:</span>
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="rounded-full border border-gray-300 px-2.5 py-0.5 text-xs text-gray-600 hover:border-navy hover:text-navy"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
      <p className="mt-1 text-xs text-gray-500">
        {value.length}/{max} skills. Press Enter or comma to add.
      </p>
    </div>
  )
}