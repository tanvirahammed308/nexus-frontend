
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiTag } from "react-icons/fi";

export default function DiscountBanner() {
  return (
    <section >
      <div className="relative min-h-[280px] overflow-hidden rounded-2xl bg-[#2B426A] sm:min-h-[320px]">

        {/* Background Image */}
        <Image
          src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1400&q=85"
          alt="Special shopping discount"
          fill
          sizes="100vw"
          className="object-cover"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#172D50]/95 via-[#2B426A]/85 to-[#2B426A]/30" />

        {/* Content */}
        <div className="relative z-10 flex min-h-[280px] flex-col justify-center px-6 py-10 sm:min-h-[320px] sm:px-12">

          <div className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[#56D4FF]">
            <FiTag size={18} />
            Special Offer
          </div>

          <h2 className="max-w-xl text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
            Big Savings,
            <span className="block text-[#56D4FF]">
              Bigger Smiles!
            </span>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-6 text-gray-200 sm:text-base">
            Enjoy up to 40% OFF on selected products.
            Grab your favorites before the offer ends!
          </p>

          {/* Discount */}
          <div className="mt-5 flex items-center gap-3">
            <span className="text-5xl font-black text-white sm:text-6xl">
              40%
            </span>
            <span className="text-lg font-bold uppercase leading-tight text-[#56D4FF]">
              OFF
              <span className="block text-sm font-medium text-white">
                Selected Items
              </span>
            </span>
          </div>

          {/* Button */}
          <Link
            href="/products"
            className="mt-7 inline-flex w-fit items-center gap-3 rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition duration-300 hover:bg-white hover:text-[#2B426A]"
          >
            Shop Now
            <FiArrowRight size={18} />
          </Link>

        </div>
      </div>
    </section>
  );
}
