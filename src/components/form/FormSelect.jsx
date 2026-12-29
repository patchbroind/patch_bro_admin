import React from "react";
import FormField from "./FormField";
import Select from "@/components/ui/Select";

export function FormSelect({ label, error, helper, required, options = [], value, onChange, placeholder, className }) {
  return (
    <FormField label={label} error={error} helper={helper} required={required} className={className}>
      <Select value={value} onChange={onChange} error={Boolean(error)}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>
    </FormField>
  );
}
export default FormSelect;
