interface ChoiceProps<Value extends string> {
  label?: string
  value: Value | undefined
  options: { value: Value; name: string; detail?: string }[]
  onChange: (value: Value) => void
}

export const Choice = <Value extends string>({ label, value, options, onChange }: ChoiceProps<Value>) => (
  <fieldset className="choice">
    {label && <legend>{label}</legend>}
    {options.map((option) => (
      <button key={option.value} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
        {option.name}
        {option.detail && (
          <small>
            <i className="coin" /> {option.detail}
          </small>
        )}
      </button>
    ))}
  </fieldset>
)
