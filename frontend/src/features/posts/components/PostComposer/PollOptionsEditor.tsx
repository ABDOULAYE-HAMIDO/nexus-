import { Plus, X, GripVertical } from 'lucide-react'

interface PollOptionsEditorProps {
  options: string[]
  onChange: (options: string[]) => void
}

export function PollOptionsEditor({ options, onChange }: PollOptionsEditorProps) {
  const addOption = () => {
    if (options.length >= 10) return
    onChange([...options, ''])
  }

  const removeOption = (index: number) => {
    if (options.length <= 2) return
    onChange(options.filter((_, i) => i !== index))
  }

  const updateOption = (index: number, value: string) => {
    const next = [...options]
    next[index] = value
    onChange(next)
  }

  return (
    <div className="space-y-2 mt-3 p-3 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)]">
      <p className="text-xs text-text-secondary font-medium uppercase tracking-wider">Options du sondage</p>
      {options.map((opt, i) => (
        <div key={i} className="flex items-center gap-2">
          <GripVertical size={14} className="text-text-secondary shrink-0" />
          <div className="flex items-center gap-2 flex-1 bg-secondary-dark rounded-md px-3 py-1.5">
            <span className="text-xs text-text-secondary w-4">{i + 1}.</span>
            <input
              value={opt}
              onChange={(e) => updateOption(i, e.target.value)}
              placeholder={`Option ${i + 1}`}
              maxLength={100}
              className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-secondary focus:outline-none"
            />
            <span className="text-[10px] text-text-secondary">{opt.length}/100</span>
          </div>
          {options.length > 2 && (
            <button onClick={() => removeOption(i)} className="p-1 hover:bg-red-500/10 rounded transition-colors">
              <X size={14} className="text-red-400" />
            </button>
          )}
        </div>
      ))}
      {options.length < 10 && (
        <button
          onClick={addOption}
          className="flex items-center gap-1.5 text-sm text-accent-red hover:text-accent-red/80 transition-colors mt-1"
        >
          <Plus size={14} />
          Ajouter une option
        </button>
      )}
    </div>
  )
}
