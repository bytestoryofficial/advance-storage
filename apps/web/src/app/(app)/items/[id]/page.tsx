import { ItemDetails } from '@/features/items';
import { notFound } from 'next/navigation';

import { ITEM_PAGE_ENABLED } from '@/features/items/constants/items.constants';

interface IItemPageProps {
  params: Promise<{ id: string }>;
}

const ItemPage = async ({ params }: IItemPageProps) => {
  if (!ITEM_PAGE_ENABLED) notFound();

  const { id } = await params;

  return <ItemDetails id={id} />;
};

export default ItemPage;
