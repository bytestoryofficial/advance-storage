'use client';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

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
 * Confirms a deletion. The delete itself is optimistic (the row disappears at once),
 * so this dialog only asks; it doesn't wait for the server.
 */
export const DeleteItemDialog = ({ open, entry, onCancel, onConfirm }: IDeleteItemDialogProps) => {
  const name: string = entry ? itemDisplayName(entry.item) : '';
  const listedWarning: string = entry?.forSale
    ? ' It will also disappear from the clan market.'
    : '';

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle>Delete {name}?</DialogTitle>

      <DialogContent>
        <DialogContentText>
          This removes it from your inventory and can&apos;t be undone.{listedWarning}
        </DialogContentText>
      </DialogContent>

      <DialogActions>
        <Button onClick={onCancel} autoFocus>
          Cancel
        </Button>
        <Button color="error" variant="contained" onClick={() => entry && onConfirm(entry)}>
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
};
