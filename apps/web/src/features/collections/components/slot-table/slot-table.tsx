import TableContainer from '@mui/material/TableContainer';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';

import { ITEM_KIND_LABELS, itemDisplayName } from '@/features/items/constants/items.constants';

import { formatChance } from '@/lib/format';

import { ItemCell, ItemLink, MutedCell } from './slot-table.styles';
import { ItemIcon } from '@/components/item-icon/item-icon';

import type { TCollectionSlot } from '../../collections.types';

interface ISlotTableProps {
  slots: readonly TCollectionSlot[];
}

/** One row per slot. The item name is a link, so the row works with a keyboard and a screen reader. */
export const SlotTable = ({ slots }: ISlotTableProps) => {
  const rows = slots.map((slot: TCollectionSlot) => (
    <TableRow key={slot.item.id} hover>
      <TableCell>
        <MutedCell>{slot.slotOrder}</MutedCell>
      </TableCell>

      <TableCell>
        <ItemCell>
          <ItemIcon file={slot.item.iconFile} />
          <ItemLink href={`/items/${slot.item.id}`}>{itemDisplayName(slot.item)}</ItemLink>
        </ItemCell>
      </TableCell>

      <TableCell>{ITEM_KIND_LABELS[slot.item.kind]}</TableCell>

      <TableCell align="right">{formatChance(slot.dropChancePercent)}</TableCell>
    </TableRow>
  ));

  return (
    <TableContainer component={Paper}>
      <Table size="small" aria-label="Items in this edition">
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <TableCell>Item</TableCell>
            <TableCell>Kind</TableCell>
            <TableCell align="right">Drop chance</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>{rows}</TableBody>
      </Table>
    </TableContainer>
  );
};
