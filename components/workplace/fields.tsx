import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Payload } from "@/lib/simulation/engine";

export function SelectField({
  label,
  name,
  options,
  initial = "",
  value,
  onValueChange,
}: {
  label: string;
  name: string;
  options: Record<string, string>;
  initial?: string;
  value?: string;
  onValueChange?: (next: string) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const selected = value ?? draft;
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium">
      {label}
      <NativeSelect
        name={name}
        value={selected}
        onChange={(event) => (onValueChange ?? setDraft)(event.target.value)}
        required
      >
        {!initial && (
          <NativeSelectOption value="" disabled>
            Select an option
          </NativeSelectOption>
        )}
        {Object.entries(options).map(([value, title]) => (
          <NativeSelectOption key={value} value={value}>
            {title}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {options[selected]?.length > 24 && (
        <span
          aria-hidden="true"
          className="font-normal text-stone-700 sm:hidden"
        >
          {options[selected]}
        </span>
      )}
    </label>
  );
}

export type ToolProps = {
  tool: string;
  previous: ReadonlyMap<string, Payload>;
  disabled: boolean;
  onSubmit: (payload: Payload) => void;
};

export function WorkForm({
  children,
  disabled,
  onSubmit,
  action = "Submit work",
}: {
  children: ReactNode;
  disabled: boolean;
  onSubmit: ToolProps["onSubmit"];
  action?: string;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(
      Object.fromEntries(
        [...new FormData(event.currentTarget)].map(([key, value]) => [
          key,
          String(value),
        ]),
      ),
    );
  }
  return (
    <form onSubmit={submit}>
      <fieldset className="grid gap-5" disabled={disabled}>
        <legend className="sr-only">Submit work</legend>
        {children}
        <Button type="submit" className="justify-self-start">
          {action}
        </Button>
      </fieldset>
    </form>
  );
}
