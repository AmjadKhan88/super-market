import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useFeaturedProducts } from '@/hooks/useProducts';
import SectionHeading from '@/components/ui/SectionHeading';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton';
import { buttonClasses } from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';

export default function FeaturedProducts() {
  const { data, isLoading, isError } = useFeaturedProducts(8);
  const products = data?.data || [];

  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading
          eyebrow="The edit"
          title="Check what we have"
          description="Hand-picked pieces our community keeps coming back to."
          action={
            <Link to="/shop" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
              View all products <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, index) => <ProductCardSkeleton key={index} />)
            : products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} className="animate-fade-up" />
              ))}
        </div>

        {!isLoading && (isError || products.length === 0) ? (
          <EmptyState
            icon={ArrowRight}
            title="The edit is being curated"
            description="Check back soon or browse the full collection."
            actionLabel="Browse all products"
            actionTo="/shop"
            className="mt-8"
          />
        ) : null}
      </div>
    </section>
  );
}
