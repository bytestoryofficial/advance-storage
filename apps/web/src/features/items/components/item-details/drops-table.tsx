import TableContainer from '@mui/material/TableContainer';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';

import { formatChance } from '@/lib/format';

import type { TItemDrop } from '../../items.types';

import { TableLink } from './item-details.styles';

interface IDropsTableProps {
  drops: readonly TItemDrop[];
}

export const DropsTable = ({ drops }: IDropsTableProps) => {
  const rows = drops.map((drop: TItemDrop) => (
    <TableRow key={`${drop.collectionSlug}-${drop.editionNo}`} hover>
      <TableCell>
        <TableLink href={`/collections/${drop.collectionSlug}`}>
          {drop.collectionNameRu ?? drop.collectionSlug}
        </TableLink>
      </TableCell>
      <TableCell>{drop.editionNo}</TableCell>
      <TableCell>{drop.slotOrder}</TableCell>
      <TableCell align="right">{formatChance(drop.dropChancePercent)}</TableCell>
    </TableRow>
  ));

  return (
    <TableContainer component={Paper}>
      <Table size="small" aria-label="Cases this item drops from">
        <TableHead>
          <TableRow>
            <TableCell>Collection</TableCell>
            <TableCell>Edition</TableCell>
            <TableCell>Slot</TableCell>
            <TableCell align="right">Drop chance</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>{rows}</TableBody>
      </Table>
    </TableContainer>
  );
};
