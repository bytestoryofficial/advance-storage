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

import { itemDisplayName } from '@/features/items/constants/items.constants';
import { ApiError } from '@/lib/api';
import { errorMessage } from '@/lib/error-message';
import { applyFieldErrors } from '@/lib/form-errors';

import { SOURCE_OPTIONS } from '../../constants/inventory.constants';
import type { TInventoryItem } from '../../inventory.types';
import { toNullableNumber, toNullableText } from '../../lib/form-values';
import {
  EDIT_ITEM_API_FIELDS,
  editItemDefaults,
  editItemFormSchema,
  type TEditItemFormValues,
} from '../../schemas/edit-item-form.schema';
import { useUpdateInventoryItem } from '../../use-inventory-mutations';

import { Fields, PriceRow } from '../inventory-form.styles';

// ============================================ TYPES ============================================

interface IEditItemDialogProps {
  open: boolean;
  /** Kept while the dialog fades out, so its content doesn't vanish mid-animation. */
  entry: TInventoryItem | null;
  onClose: () => void;
  onSaved: () => void;
}

interface IEditItemFormProps {
  entry: TInventoryItem;
  isPending: boolean;
  onSubmit: (values: TEditItemFormValues) => Promise<void>;
  onCancel: () => void;
}

// ============================================ FORM ============================================

/**
 * Mounted fresh for each item (`key={entry.id}`): its defaults come from that item,
 * with no effect needed to reset the form when the item changes.
 */
const EditItemForm = ({ entry, isPending, onSubmit, onCancel }: IEditItemFormProps) => {
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TEditItemFormValues>({
    resolver: zodResolver(editItemFormSchema),
    defaultValues: editItemDefaults(entry),
  });

  const submit = handleSubmit(async (values: TEditItemFormValues): Promise<void> => {
    try {
      await onSubmit(values);
    } catch (error: unknown) {
      if (error instanceof ApiError && applyFieldErrors(error, setError, EDIT_ITEM_API_FIELDS)) {
        return;
      }

      setError('root', { message: errorMessage(error) });
    }
  });

  const rootError: string | undefined = errors.root?.message;

  return (
    <form onSubmit={submit} noValidate>
      <DialogTitle>Edit {itemDisplayName(entry.item)}</DialogTitle>

      <DialogContent>
        <Fields>
          {rootError && <Alert severity="error">{rootError}</Alert>}

          <Controller
            name="source"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Source">
                {SOURCE_OPTIONS.map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <PriceRow>
            <TextField
              {...register('boughtSapphires', { setValueAs: toNullableNumber })}
              type="number"
              label="Bought for (sapphires)"
              error={Boolean(errors.boughtSapphires)}
              helperText={errors.boughtSapphires?.message ?? 'Empty clears the price'}
              slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
            />
            <TextField
              {...register('boughtMatix', { setValueAs: toNullableNumber })}
              type="number"
              label="Bought for (matix)"
              error={Boolean(errors.boughtMatix)}
              helperText={errors.boughtMatix?.message}
              slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
            />
          </PriceRow>

          <TextField
            {...register('note', { setValueAs: toNullableText })}
            label="Note"
            multiline
            minRows={2}
            error={Boolean(errors.note)}
            helperText={errors.note?.message ?? 'Optional, only you see it'}
          />
        </Fields>
      </DialogContent>

      <DialogActions>
        <Button onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" loading={isPending}>
          Save
        </Button>
      </DialogActions>
    </form>
  );
};

// ============================================ DIALOG ============================================

export const EditItemDialog = ({ open, entry, onClose, onSaved }: IEditItemDialogProps) => {
  const update = useUpdateInventoryItem();

  // Esc, a click outside and Cancel: ignored while the request runs
  const handleClose = (): void => {
    if (!update.isPending) onClose();
  };

  const handleSubmit = async (values: TEditItemFormValues): Promise<void> => {
    if (!entry) return;

    await update.mutateAsync({ id: entry.id, patch: values });
    onSaved();
    onClose();
  };

  const form = entry ? (
    <EditItemForm
      key={entry.id}
      entry={entry}
      isPending={update.isPending}
      onSubmit={handleSubmit}
      onCancel={handleClose}
    />
  ) : null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ transition: { onExited: () => update.reset() } }}
    >
      {form}
    </Dialog>
  );
};
