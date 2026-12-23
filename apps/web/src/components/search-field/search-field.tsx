'use client';

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import SearchRounded from '@mui/icons-material/SearchRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';

import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { ClearButton, KeyHint, NO_NATIVE_CLEAR, SearchIconSlot } from './search-field.styles';

// ============================================ CONSTANTS ============================================

const DEFAULT_DEBOUNCE_MS: number = 300;

/** Pressing this anywhere (outside another field) focuses the search. */
const FOCUS_KEY: string = '/';

// ============================================ TYPES ============================================

interface ISearchFieldProps {
  label: string;
  placeholder: string;
  // Accessible name of the clear button, e.g. "Clear search".
  clearLabel: string;
  // The applied search (usually from the URL).
  value: string;
  // Called with the text once typing pauses, and only if it changed
  onChange: (value: string) => void;
  debounceMs?: number;
}

// ============================================ HELPERS ============================================

/** True while the user is typing somewhere else: the shortcut must not steal that key. */
const isTypingElsewhere = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

// ============================================ COMPONENT ============================================

/**
 * A search input that types instantly but reports only after a pause:
 * one URL update and one request per pause, not per key.
 *
 * - Clear button and Esc report at once (no pause) and keep the focus in the field.
 * - `/` anywhere on the page focuses it.
 */
export const SearchField = ({
  label,
  placeholder,
  clearLabel,
  value,
  onChange,
  debounceMs = DEFAULT_DEBOUNCE_MS,
}: ISearchFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const [text, setText] = useState<string>(value);
  const debouncedText: string = useDebouncedValue(text, debounceMs);

  const [syncedValue, setSyncedValue] = useState<string>(value);

  if (value !== syncedValue) {
    setSyncedValue(value);

    if (value !== debouncedText) setText(value);
  }

  const report = useEffectEvent((next: string): void => {
    if (next !== value) onChange(next);
  });

  useEffect(() => {
    report(debouncedText);
  }, [debouncedText]);

  useEffect(() => {
    const handleKey = (event: globalThis.KeyboardEvent): void => {
      if (event.key !== FOCUS_KEY || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingElsewhere(event.target)) return;

      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Handlers ----------------------------------------------

  const clear = (): void => {
    setText('');
    onChange('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape' && text) {
      event.preventDefault();
      clear();
    }
  };

  // Renders ---------------------------------------------------

  const endAdornment = (
    <InputAdornment position="end">
      {text ? (
        <ClearButton type="button" aria-label={clearLabel} onClick={clear}>
          <CloseRounded />
        </ClearButton>
      ) : (
        <KeyHint aria-hidden>{FOCUS_KEY}</KeyHint>
      )}
    </InputAdornment>
  );

  return (
    <TextField
      type="search"
      variant="standard"
      label={label}
      placeholder={placeholder}
      value={text}
      inputRef={inputRef}
      onChange={(event: ChangeEvent<HTMLInputElement>) => setText(event.target.value)}
      onKeyDown={handleKeyDown}
      sx={NO_NATIVE_CLEAR}
      slotProps={{
        inputLabel: { shrink: true },
        input: {
          startAdornment: (
            <SearchIconSlot aria-hidden>
              <SearchRounded />
            </SearchIconSlot>
          ),
          endAdornment,
        },
      }}
    />
  );
};
