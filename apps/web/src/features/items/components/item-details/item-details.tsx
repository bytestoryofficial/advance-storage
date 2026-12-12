'use client';

import { useQuery } from '@tanstack/react-query';
import Skeleton from '@mui/material/Skeleton';
import Chip from '@mui/material/Chip';

import { ErrorState } from '@/components/error-state/error-state';
import { ItemIcon } from '@/components/item-icon/item-icon';
import { DropsTable } from './drops-table';
import {
  BackLink,
  Code,
  Facts,
  Header,
  MutedText,
  SectionTitle,
  Title,
} from './item-details.styles';

import { ITEM_KIND_LABELS, itemDisplayName, RENDER_LABELS } from '../../constants/items.constants';

import { itemQueries } from '../../items.queries';

import { TItemDetails } from '../../items.types';

// ============================================ TYPES ============================================

interface IItemDetailsProps {
  id: string;
}

// ============================================ HELPER ============================================

/** How the item is drawn, in words: shown in the item's facts. */
const describeRender = (asset: TItemDetails['asset']): string => {
  if (asset === null) return 'Not in the current pack';

  const label: string = RENDER_LABELS[asset.kind];
  return asset.animated ? `${label} · animated` : label;
};

// ============================================ COMPONENT ============================================

export const ItemDetails = ({ id }: IItemDetailsProps) => {
  const { data: item, error, refetch } = useQuery(itemQueries.detail(id));

  const backLink = <BackLink href="/">← Catalog</BackLink>;

  if (!item) {
    if (error) {
      return (
        <>
          {backLink}
          <ErrorState
            error={error}
            notFoundMessage="This item doesn't exist."
            onRetry={() => void refetch()}
          />
        </>
      );
    }

    return (
      <>
        {backLink}
        <Skeleton width={320} height={40} />
        <Skeleton width={240} height={24} sx={{ mt: 2 }} />
        <Skeleton variant="rectangular" height={160} sx={{ mt: 4, borderRadius: 2 }} />
      </>
    );
  }

  const aliases =
    item.aliases.length > 0 ? (
      item.aliases.map((alias: string) => <Chip key={alias} label={alias} size="small" />)
    ) : (
      <MutedText>None</MutedText>
    );

  const drops =
    item.drops.length > 0 ? (
      <DropsTable drops={item.drops} />
    ) : (
      <MutedText>This item doesn&apos;t drop from any case.</MutedText>
    );

  return (
    <>
      {backLink}
      <Header>
        <ItemIcon file={item.asset?.iconFile ?? null} size={64} />
        <Title>{itemDisplayName(item)}</Title>
        <Chip label={ITEM_KIND_LABELS[item.kind]} size="small" variant="outlined" />
      </Header>

      <Facts>
        <dt>Nexo ID</dt>
        <dd>{item.nexoId ? <Code>{item.nexoId}</Code> : <MutedText>—</MutedText>}</dd>
        <dt>EI ID</dt>
        <dd>{item.eiId ? <Code>{item.eiId}</Code> : <MutedText>—</MutedText>}</dd>
        <dt>Render</dt>
        <dd>{describeRender(item.asset)}</dd>
        <dt>Aliases</dt>
        <dd>{aliases}</dd>
      </Facts>

      <SectionTitle>Drops from</SectionTitle>
      {drops}
    </>
  );
};
