'use client';

import Autocomplete from '@mui/material/Autocomplete';
import { type HTMLAttributes, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import TextField from '@mui/material/TextField';

import { ItemIcon } from '@/components/item-icon/item-icon';

import { useDebouncedValue } from '@/hooks/use-debounced-value';

import type { TItemListEntry } from '../../items.types';

import { itemQueries } from '../../items.queries';

import { ITEM_KIND_LABELS, itemDisplayName } from '../../constants/items.constants';

import { Option, OptionMeta } from './item-picker.styles';

// =============================================== CONSTANTS ===========================================

const SEARCH_DELAY_MS: number = 300;

// =============================================== TYPES ===========================================

interface IItemPickerProps {
  value: TItemListEntry | null;
  onChange: (item: TItemListEntry | null) => void;
  /** Shown under the field; used by the form for validation messages. */
  error?: string;
  /** Lets a form focus the field on a validation error. */
  inputRef?: React.Ref<HTMLInputElement>;
}

// =============================================== COMPONENTS ===========================================

export const ItemPicker = ({ value, onChange, error, inputRef }: IItemPickerProps) => {
  const [inputValue, setInputValue] = useState<string>('');
  const search: string = useDebouncedValue(inputValue.trim(), SEARCH_DELAY_MS);
  const { data, isFetching } = useQuery(itemQueries.search(search));

  const options: TItemListEntry[] = search.length >= 2 ? (data?.items ?? []) : [];

  const renderOption = (
    { key, ...props }: HTMLAttributes<HTMLLIElement> & { key: React.Key },
    option: TItemListEntry,
  ) => (
    <Option key={key} {...props}>
      <ItemIcon file={option.asset?.iconFile ?? null} />
      <span>
        {itemDisplayName(option)}
        <OptionMeta>
          {ITEM_KIND_LABELS[option.kind]}
          {option.nexoId ? ` · ${option.nexoId}` : ''}
        </OptionMeta>
      </span>
    </Option>
  );
  const noOptionsText: string = search.length < 2 ? 'Type at least 2 characters' : 'No items found';

  return (
    <Autocomplete
      value={value}
      onChange={(_event, item: TItemListEntry | null) => onChange(item)}
      inputValue={inputValue}
      onInputChange={(_event, text: string) => setInputValue(text)}
      options={options}
      filterOptions={(all) => all}
      getOptionLabel={(option: TItemListEntry) => itemDisplayName(option)}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      renderOption={renderOption}
      loading={isFetching}
      noOptionsText={noOptionsText}
      renderInput={(params) => (
        <TextField
          {...params}
          inputRef={inputRef}
          label="Item"
          placeholder="Search by name or ID"
          error={Boolean(error)}
          helperText={error}
        />
      )}
    />
  );
};
