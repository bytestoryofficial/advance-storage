'use client';

import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import { pluralize } from '@/lib/format';

import { AddItemDialog } from '../add-item-dialog/add-item-dialog';

import { Header } from './inventory-header.styles';

// ============================================ CONSTANTS ============================================

const MESSAGE_DURATION_MS: number = 4000;

// ============================================ COMPONENT ============================================

/** The page title and the "Add item" action. Owns the dialog's open state and the confirmation. */
export const InventoryHeader = () => {
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <Header>
      <Typography variant="h1">My inventory</Typography>
      <Button variant="contained" onClick={() => setDialogOpen(true)}>
        Add item
      </Button>

      <AddItemDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdded={(count: number) => setMessage(`Added ${pluralize(count, 'item')}`)}
      />
      <Snackbar
        open={message !== null}
        autoHideDuration={MESSAGE_DURATION_MS}
        onClose={() => setMessage(null)}
        message={message}
      />
    </Header>
  );
};
