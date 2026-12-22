'use client';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useTranslations } from 'next-intl';

import { itemDisplayName } from '@/features/items/constants/items.constants';

import type { TInventoryItem } from '../../inventory.types';

// ============================================ TYPES ============================================

interface IDeleteItemDialogProps {
  open: boolean;
  /** Kept while the dialog fades out, so its text doesn't vanish mid-animation. */
  entry: TInventoryItem | null;
  onCancel: () => void;
  onConfirm: (entry: TInventoryItem) => void;
}

// ============================================ COMPONENT ============================================

/**
 * Confirms removing one copy. The removal itself is optimistic (the card disappears at once),
 * so this dialog only asks; it doesn't wait for the server.
 */
export const DeleteItemDialog = ({ open, entry, onCancel, onConfirm }: IDeleteItemDialogProps) => {
  const t = useTranslations('inventory');

  const name: string = entry
    ? itemDisplayName({ ...entry.item, primaryAlias: entry.item.aliases[0]?.alias ?? null })
    : '';

  const listedWarning = entry?.forSale && ` ${t('removeListed')}`;

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle>{t('removeTitle', { name })}</DialogTitle>

      <DialogContent>
        <DialogContentText>
          {t('removeBody')}
          {listedWarning}
        </DialogContentText>
      </DialogContent>

      <DialogActions>
        {/* Focus starts on the safe choice: Enter in a hurry doesn't remove anything */}
        <Button onClick={onCancel} autoFocus>
          {t('cancel')}
        </Button>
        <Button color="error" variant="contained" onClick={() => entry && onConfirm(entry)}>
          {t('removeConfirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
