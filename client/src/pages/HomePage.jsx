import { useEffect } from 'react';
import Hero from '@/components/home/Hero';
import BenefitStrip from '@/components/home/BenefitStrip';
import ShopByCategory from '@/components/home/ShopByCategory';
import PromoGrid from '@/components/home/PromoGrid';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import EditorialSection from '@/components/home/EditorialSection';
import NewsletterSection from '@/components/home/NewsletterSection';

export default function HomePage() {
  useEffect(() => {
    document.title = 'Dine Market — Modern Everyday Essentials';
  }, []);

  return (
    <>
      <Hero />
      <BenefitStrip />
      <ShopByCategory />
      <PromoGrid />
      <FeaturedProducts />
      <EditorialSection />
      <NewsletterSection />
    </>
  );
}
