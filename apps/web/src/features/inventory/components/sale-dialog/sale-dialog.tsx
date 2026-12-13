'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { itemDisplayName } from '@/features/items/constants/items.constants';
import { ApiError } from '@/lib/api';
import { errorMessage } from '@/lib/error-message';
import { applyFieldErrors } from '@/lib/form-errors';

import type { TInventoryItem } from '../../inventory.types';
import { toNullableNumber } from '../../lib/form-values';
import {
  SALE_API_FIELDS,
  saleDefaults,
  saleFormSchema,
  type TSaleFormValues,
} from '../../schemas/sale-form.schema';
import { useUpdateInventoryItem } from '../../use-inventory-mutations';

import { Fields, PriceRow } from '../inventory-form.styles';

// ============================================ TYPES ============================================

interface ISaleDialogProps {
  open: boolean;
  /** Kept while the dialog fades out, so its content doesn't vanish mid-animation. */
  entry: TInventoryItem | null;
  onClose: () => void;
  onListed: () => void;
}

interface ISaleFormProps {
  entry: TInventoryItem;
  isPending: boolean;
  onSubmit: (values: TSaleFormValues) => Promise<void>;
  onCancel: () => void;
}

// ============================================ FORM ============================================

/** Mounted fresh for each item (`key={entry.id}`), starting from its stored asking price. */
const SaleForm = ({ entry, isPending, onSubmit, onCancel }: ISaleFormProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TSaleFormValues>({
    resolver: zodResolver(saleFormSchema),
    defaultValues: saleDefaults(entry),
  });

  const submit = handleSubmit(async (values: TSaleFormValues): Promise<void> => {
    try {
      await onSubmit(values);
    } catch (error: unknown) {
      if (error instanceof ApiError && applyFieldErrors(error, setError, SALE_API_FIELDS)) return;

      setError('root', { message: errorMessage(error) });
    }
  });

  const title: string = entry.forSale ? 'Change price' : 'List for sale';
  const rootError: string | undefined = errors.root?.message;

  return (
    <form onSubmit={submit} noValidate>
      <DialogTitle>{title}</DialogTitle>

      <DialogContent>
        <Fields>
          <DialogContentText>
            {itemDisplayName(entry.item)} will be visible on the clan market with this price.
          </DialogContentText>

          {rootError && <Alert severity="error">{rootError}</Alert>}

          <PriceRow>
            <TextField
              {...register('askSapphires', { setValueAs: toNullableNumber })}
              type="number"
              label="Price (sapphires)"
              error={Boolean(errors.askSapphires)}
              helperText={errors.askSapphires?.message}
              slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
            />
            <TextField
              {...register('askMatix', { setValueAs: toNullableNumber })}
              type="number"
              label="Price (matix)"
              error={Boolean(errors.askMatix)}
              helperText={errors.askMatix?.message}
              slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
            />
          </PriceRow>
        </Fields>
      </DialogContent>

      <DialogActions>
        <Button onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" loading={isPending}>
          {entry.forSale ? 'Save price' : 'List'}
        </Button>
      </DialogActions>
    </form>
  );
};

// ============================================ DIALOG ============================================

export const SaleDialog = ({ open, entry, onClose, onListed }: ISaleDialogProps) => {
  const update = useUpdateInventoryItem();

  const handleClose = (): void => {
    if (!update.isPending) onClose();
  };

  const handleSubmit = async (values: TSaleFormValues): Promise<void> => {
    if (!entry) return;

    await update.mutateAsync({ id: entry.id, patch: { forSale: true, ...values } });
    onListed();
    onClose();
  };

  const form = entry ? (
    <SaleForm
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
      maxWidth="xs"
      slotProps={{ transition: { onExited: () => update.reset() } }}
    >
      {form}
    </Dialog>
  );
};
