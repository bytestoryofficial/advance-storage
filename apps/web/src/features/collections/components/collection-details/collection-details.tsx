'use client';

import { useState, type SyntheticEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import Skeleton from '@mui/material/Skeleton';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

import { pluralize } from '@/lib/format';

import { ErrorState } from '@/components/error-state/error-state';

import { collectionQueries } from '../../queries';

import type { TCollectionEdition } from '../../collections.types';

import { COLLECTION_KIND_LABELS } from '../../constants/collections.constants';
import {
  BackLink,
  EditionTabsWrap,
  Header,
  KindChip,
  Subtitle,
  Title,
} from './collection-details.styles';
import { SlotTable } from '../slot-table/slot-table';

interface ICollectionDetailsProps {
  slug: string;
}

export const CollectionDetails = ({ slug }: ICollectionDetailsProps) => {
  const { data, error, refetch } = useQuery(collectionQueries.detail(slug));

  const [selectedEditionNo, setSelectedEditionNo] = useState<number | null>(null);

  const backLink = <BackLink href="/">← Catalog</BackLink>;

  if (!data) {
    if (error) {
      return (
        <>
          {backLink}
          <ErrorState
            error={error}
            notFoundMessage="This collection doesn't exist."
            onRetry={() => void refetch()}
          />
        </>
      );
    }

    return (
      <>
        {backLink}
        <Skeleton width={280} height={40} />
        <Skeleton variant="rectangular" height={320} sx={{ mt: 3, borderRadius: 2 }} />
      </>
    );
  }

  // Editions arrive newest first
  const edition: TCollectionEdition | undefined =
    data.editions.find((entry: TCollectionEdition) => entry.editionNo === selectedEditionNo) ??
    data.editions[0];

  const handleEditionChange = (_event: SyntheticEvent, editionNo: number): void => {
    setSelectedEditionNo(editionNo);
  };

  const editionTabs = data.editions.length > 1 && edition && (
    <EditionTabsWrap>
      <Tabs value={edition.editionNo} onChange={handleEditionChange} aria-label="Editions">
        {data.editions.map((entry: TCollectionEdition) => (
          <Tab
            key={entry.editionNo}
            value={entry.editionNo}
            label={`Edition ${entry.editionNo}${entry.status === 'legacy' ? ' · legacy' : ''}`}
          />
        ))}
      </Tabs>
    </EditionTabsWrap>
  );

  const slotTable = edition ? (
    <SlotTable slots={edition.slots} />
  ) : (
    <Subtitle>This collection has no editions yet.</Subtitle>
  );

  return (
    <>
      {backLink}
      <Header>
        <Title>{data.nameRu ?? data.slug}</Title>
        <KindChip label={COLLECTION_KIND_LABELS[data.kind]} size="small" variant="outlined" />
      </Header>
      <Subtitle>
        {data.slug} · {pluralize(data.editions.length, 'edition')}
      </Subtitle>
      {editionTabs}
      {slotTable}
    </>
  );
};
