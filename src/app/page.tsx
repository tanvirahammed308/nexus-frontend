"use client";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Hero from "@/components/home/Hero";


export default function HomePage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
     <Hero />

      <section id="products" className="py-16">
        <FeaturedProducts />
      </section>
    </main>
  );
}