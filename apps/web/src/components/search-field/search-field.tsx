'use client';

import { useEffect, useEffectEvent, useState, type ChangeEvent } from 'react';
import TextField from '@mui/material/TextField';

import { useDebouncedValue } from '@/hooks/use-debounced-value';

// ============================================ CONSTANTS ============================================

const DEFAULT_DEBOUNCE_MS: number = 300;

// ============================================ TYPES ============================================

interface ISearchFieldProps {
  label: string;
  placeholder: string;
  // The applied search (usually from the URL).
  value: string;
  // Called with the text once typing pauses, and only if it changed
  onChange: (value: string) => void;
  debounceMs?: number;
}

// ============================================ COMPONENT ============================================

/**
 * A search input that types instantly but reports only after a pause:
 * one URL update and one request per pause, not per key.
 */
export const SearchField = ({
  label,
  placeholder,
  value,
  onChange,
  debounceMs = DEFAULT_DEBOUNCE_MS,
}: ISearchFieldProps) => {
  const [text, setText] = useState<string>(value);
  const debouncedText: string = useDebouncedValue(text, debounceMs);

  const report = useEffectEvent((next: string): void => {
    if (next !== value) onChange(next);
  });

  useEffect(() => {
    report(debouncedText);
  }, [debouncedText]);

  return (
    <TextField
      type="search"
      variant="standard"
      label={label}
      placeholder={placeholder}
      value={text}
      onChange={(event: ChangeEvent<HTMLInputElement>) => setText(event.target.value)}
      slotProps={{ inputLabel: { shrink: true } }}
    />
  );
};
