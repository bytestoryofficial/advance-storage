'use client';

import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { type MouseEvent, useId, useState } from 'react';

import type { TInventoryAction, TInventoryItem } from '../../inventory.types';

// ============================================ TYPES ============================================

interface IInventoryRowMenuProps {
  entry: TInventoryItem;
  /** Used in the button's accessible name: "Actions for Fairy sword". */
  label: string;
  onAction: (action: TInventoryAction, entry: TInventoryItem) => void;
}

// ============================================ COMPONENT ============================================

/** The ⋮ menu of one inventory row. The table decides what each action does. */
export const InventoryRowMenu = ({ entry, label, onAction }: IInventoryRowMenuProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId: string = useId();
  const isOpen: boolean = anchor !== null;

  const choose = (action: TInventoryAction): void => {
    setAnchor(null);
    onAction(action, entry);
  };

  const saleItems = entry.forSale
    ? [
        <MenuItem key="sell" onClick={() => choose('sell')}>
          Change price
        </MenuItem>,
        <MenuItem key="unlist" onClick={() => choose('unlist')}>
          Unlist
        </MenuItem>,
      ]
    : [
        <MenuItem key="sell" onClick={() => choose('sell')}>
          List for sale
        </MenuItem>,
      ];

  return (
    <>
      <IconButton
        size="small"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-controls={isOpen ? menuId : undefined}
        aria-expanded={isOpen}
        onClick={(event: MouseEvent<HTMLElement>) => setAnchor(event.currentTarget)}
      >
        ⋮
      </IconButton>

      <Menu id={menuId} anchorEl={anchor} open={isOpen} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => choose('edit')}>Edit</MenuItem>
        {saleItems}
        <Divider />
        <MenuItem onClick={() => choose('delete')} sx={{ color: 'error.main' }}>
          Delete
        </MenuItem>
      </Menu>
    </>
  );
};
