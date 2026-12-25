interface ChoiceProps<Value extends string> {
  label: string
  value: Value
  options: { value: Value; name: string }[]
  onChange: (value: Value) => void
}

export const Choice = <Value extends string>({ label, value, options, onChange }: ChoiceProps<Value>) => (
  <fieldset className="choice">
    <legend>{label}</legend>
    {options.map((option) => (
      <button key={option.value} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
        {option.name}
      </button>
    ))}
  </fieldset>
)
