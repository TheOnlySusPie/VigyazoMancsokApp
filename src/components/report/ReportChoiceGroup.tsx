import React from 'react'

export interface ReportChoice<T extends string> {
  value: T
  label: string
  icon?: React.ReactNode
}

interface ReportChoiceGroupProps<T extends string> {
  title: string
  name: string
  value: T
  choices: ReportChoice<T>[]
  onChange: (value: T) => void
  tone?: 'pet' | 'status'
}

export function ReportChoiceGroup<T extends string>({
  title,
  name,
  value,
  choices,
  onChange,
  tone = 'pet',
}: ReportChoiceGroupProps<T>): React.JSX.Element {
  return (
    <fieldset className={`report-choice-group report-choice-group-${tone}`}>
      <legend>{title}</legend>
      <div className="report-choice-grid">
        {choices.map((choice) => (
          <label className={`report-choice ${value === choice.value ? 'is-selected' : ''}`} key={choice.value}>
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
            />
            {choice.icon}
            <span>{choice.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
