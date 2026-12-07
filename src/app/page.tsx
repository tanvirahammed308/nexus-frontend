"use client";
import DiscountBanner from "@/components/home/DiscountBanner";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Hero from "@/components/home/Hero";
import NewArrivals from "@/components/home/NewArrivals";
import PromoBanners from "@/components/home/PromoBanners";
import ServiceFeatures from "@/components/home/ServiceFeatures";


export default function HomePage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
     <Hero />

      <section id="products" className="py-16">
        <FeaturedProducts />
      </section>
      <section id="promotions" className="py-16">
        <PromoBanners />
      </section>
      <section id="discount" className="py-16">
        <DiscountBanner />
      </section>
      <section id="new-arrivals" >
        <NewArrivals />
      </section>
      <section id="services" >
        <ServiceFeatures />
      </section>
    </main>
  );
}