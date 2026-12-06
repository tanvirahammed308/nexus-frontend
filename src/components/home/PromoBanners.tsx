
import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";

const banners = [
  {
    title: "Fashion & Lifestyle",
    description: "Refresh your wardrobe with the latest trends.",
    button: "Shop Now",
    href: "/products?category=fashion",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=85",
    alt: "Fashion shopping collection",
  },
  {
    title: "Electronics & Gadgets",
    description: "Discover smart technology for everyday life.",
    button: "Shop Now",
    href: "/products?category=electronics",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000&q=85",
    alt: "Electronics and gadgets",
  },
];

export default function PromoBanners() {
  return (
    <section className="my-10 grid grid-cols-1 gap-5 md:grid-cols-2">
      {banners.map((banner) => (
        <div
          key={banner.title}
          className="group relative h-[250px] overflow-hidden rounded-xl sm:h-[300px]"
        >
          <Image
            src={banner.image}
            alt={banner.alt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />

          <div className="absolute inset-0 flex flex-col items-start justify-center p-6 sm:p-9">
            <h2 className="max-w-xs text-2xl font-bold text-white sm:text-3xl">
              {banner.title}
            </h2>

            <p className="mt-3 max-w-xs text-sm text-gray-200">
              {banner.description}
            </p>

            <Link
              href={banner.href}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2B426A]"
            >
              {banner.button}
              <FaArrowRight />
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}
