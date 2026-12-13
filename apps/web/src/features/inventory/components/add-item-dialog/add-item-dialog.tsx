'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';

import { ItemPicker } from '@/features/items';
import type { TItemListEntry } from '@/features/items/items.types';
import { ApiError } from '@/lib/api';
import { errorMessage } from '@/lib/error-message';
import { applyFieldErrors } from '@/lib/form-errors';

import { SOURCE_LABELS } from '../../constants/inventory.constants';
import type { TInventorySource } from '../../inventory.types';
import {
  ADD_ITEM_API_FIELDS,
  ADD_ITEM_DEFAULTS,
  addItemFormSchema,
  type TAddItemFormInput,
  type TAddItemFormValues,
} from '../../schemas/add-item-form.schema';
import { useAddInventoryItems } from '../../use-add-inventory-items';

import { Fields, PriceRow } from './add-item-dialog.styles';

// ============================================ HELPERS ============================================

/** Text input -> number. An empty field means "no price" (`undefined`), never 0. */
const toOptionalNumber = (value: unknown): number | undefined =>
  value === '' || value === null || value === undefined ? undefined : Number(value);

/** An empty note is no note. */
const toOptionalText = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

// `Object.entries` types keys as `string`; this object is ours, so its keys are known
const SOURCES = Object.entries(SOURCE_LABELS) as [TInventorySource, string][];

// ============================================ TYPES ============================================

interface IAddItemDialogProps {
  open: boolean;
  onClose: () => void;
  /** Called after a successful add, with the number of rows created. */
  onAdded: (count: number) => void;
}

// ============================================ COMPONENT ============================================

export const AddItemDialog = ({ open, onClose, onAdded }: IAddItemDialogProps) => {
  // The picker shows the whole item; the form only stores its ID
  const [pickedItem, setPickedItem] = useState<TItemListEntry | null>(null);
  const addItems = useAddInventoryItems();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<TAddItemFormInput, unknown, TAddItemFormValues>({
    resolver: zodResolver(addItemFormSchema),
    defaultValues: ADD_ITEM_DEFAULTS,
  });

  const submit = handleSubmit(async (values: TAddItemFormValues): Promise<void> => {
    try {
      const result = await addItems.mutateAsync(values);

      onAdded(result.items.length);
      onClose();
    } catch (error: unknown) {
      // Per-field validation errors from the API go under their fields; anything else is general
      if (error instanceof ApiError && applyFieldErrors(error, setError, ADD_ITEM_API_FIELDS)) {
        return;
      }

      setError('root', { message: errorMessage(error) });
    }
  });

  // Esc, a click outside and Cancel all land here: ignored while the request runs
  const handleClose = (): void => {
    if (!addItems.isPending) onClose();
  };

  // After the closing animation, so the fields don't visibly empty while fading out
  const handleExited = (): void => {
    reset(ADD_ITEM_DEFAULTS);
    setPickedItem(null);
    addItems.reset();
  };

  const rootError: string | undefined = errors.root?.message;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ transition: { onExited: handleExited } }}
    >
      {/* `noValidate`: messages come from our schema, not from browser bubbles */}
      <form onSubmit={submit} noValidate>
        <DialogTitle>Add item</DialogTitle>

        <DialogContent>
          <Fields>
            {rootError && <Alert severity="error">{rootError}</Alert>}

            <Controller
              name="itemId"
              control={control}
              render={({ field, fieldState }) => (
                <ItemPicker
                  value={pickedItem}
                  onChange={(item: TItemListEntry | null) => {
                    setPickedItem(item);
                    field.onChange(item?.id ?? '');
                  }}
                  error={fieldState.error?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="source"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Source">
                  {SOURCES.map(([value, label]) => (
                    <MenuItem key={value} value={value}>
                      {label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <TextField
              {...register('quantity', { setValueAs: toOptionalNumber })}
              type="number"
              label="Quantity"
              error={Boolean(errors.quantity)}
              helperText={errors.quantity?.message ?? 'Adds this many separate copies'}
              slotProps={{ htmlInput: { min: 1, max: 64, inputMode: 'numeric' } }}
            />

            <PriceRow>
              <TextField
                {...register('boughtSapphires', { setValueAs: toOptionalNumber })}
                type="number"
                label="Bought for (sapphires)"
                error={Boolean(errors.boughtSapphires)}
                helperText={errors.boughtSapphires?.message ?? 'Leave empty if unknown'}
                slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
              />
              <TextField
                {...register('boughtMatix', { setValueAs: toOptionalNumber })}
                type="number"
                label="Bought for (matix)"
                error={Boolean(errors.boughtMatix)}
                helperText={errors.boughtMatix?.message}
                slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
              />
            </PriceRow>

            <TextField
              {...register('note', { setValueAs: toOptionalText })}
              label="Note"
              multiline
              minRows={2}
              error={Boolean(errors.note)}
              helperText={errors.note?.message ?? 'Optional, only you see it'}
            />
          </Fields>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={addItems.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={addItems.isPending}>
            Add
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
