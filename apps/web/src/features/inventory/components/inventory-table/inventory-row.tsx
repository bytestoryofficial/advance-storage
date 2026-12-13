import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';

import { formatDate, formatPrice } from '@/lib/format';

import { ItemIcon } from '@/components/item-icon/item-icon';

import { itemDisplayName } from '@/features/items/constants/items.constants';
import { SOURCE_LABELS } from '../../constants/inventory.constants';

import type { TInventoryAction, TInventoryItem } from '../../inventory.types';

import { InventoryRowMenu } from '../inventory-row-menu/inventory-row-menu';

import { ItemCell, ItemLink, Muted } from './inventory-table.styles';

// ============================================ TYPES ============================================

interface IInventoryRowProps {
  entry: TInventoryItem;
  onAction: (action: TInventoryAction, entry: TInventoryItem) => void;
}

// ============================================ COMPONENT ============================================

export const InventoryRow = ({ entry, onAction }: IInventoryRowProps) => {
  const name: string = itemDisplayName(entry.item);

  const bought: string = formatPrice({
    sapphires: entry.boughtSapphires,
    matix: entry.boughtMatix,
  });

  const status = entry.forSale ? (
    <Chip
      label={`For sale · ${formatPrice({ sapphires: entry.askSapphires, matix: entry.askMatix })}`}
      size="small"
      color="primary"
      variant="outlined"
    />
  ) : (
    <Muted>Kept</Muted>
  );

  const edition = entry.edition ? (
    <Muted>
      {entry.edition.collection.nameRu ?? entry.edition.collection.slug} · #
      {entry.edition.editionNo}
    </Muted>
  ) : null;

  return (
    <TableRow hover>
      <TableCell>
        <ItemCell>
          <ItemIcon file={entry.item.asset?.iconFile ?? null} />
          <div>
            <ItemLink href={`/items/${entry.item.id}`}>{name}</ItemLink>
            <div>{edition}</div>
          </div>
        </ItemCell>
      </TableCell>
      <TableCell>{SOURCE_LABELS[entry.source]}</TableCell>
      <TableCell>{bought}</TableCell>
      <TableCell>{status}</TableCell>
      <TableCell>{formatDate(entry.acquiredAt)}</TableCell>
      <TableCell align="right">
        <InventoryRowMenu entry={entry} label={name} onAction={onAction} />
      </TableCell>
    </TableRow>
  );
};
