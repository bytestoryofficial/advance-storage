import { CollectionDetails } from '@/features/collections';

interface ICollectionPageProps {
  params: Promise<{ slug: string }>;
}

const CollectionPage = async ({ params }: ICollectionPageProps) => {
  const { slug } = await params;

  return <CollectionDetails slug={slug} />;
};

export default CollectionPage;
