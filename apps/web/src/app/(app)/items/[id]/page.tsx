import { ItemDetails } from '@/features/items';

interface IItemPageProps {
  params: Promise<{ id: string }>;
}

const ItemPage = async ({ params }: IItemPageProps) => {
  const { id } = await params;

  return <ItemDetails id={id} />;
};

export default ItemPage;
