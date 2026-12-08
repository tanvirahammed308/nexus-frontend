
import Link from "next/link";

import {
  FiShoppingBag,
  FiTruck,
  FiShield,
  FiHeadphones,
  FiHeart,
  FiTarget,
  FiEye,
  FiCheckCircle,
  FiArrowRight,
} from "react-icons/fi";

export default function AboutPage() {
  const features = [
    {
      icon: <FiShoppingBag size={26} />,
      title: "Quality Products",
      description:
        "We carefully select products to provide our customers with quality and value.",
    },
    {
      icon: <FiTruck size={26} />,
      title: "Fast Delivery",
      description:
        "We aim to make shopping convenient with reliable and timely delivery.",
    },
    {
      icon: <FiShield size={26} />,
      title: "Secure Shopping",
      description:
        "Your shopping experience and payment security are important to us.",
    },
    {
      icon: <FiHeadphones size={26} />,
      title: "Customer Support",
      description:
        "Our team is here to help you with questions and shopping-related concerns.",
    },
  ];

  const values = [
    "Customer satisfaction comes first",
    "Quality and value in every purchase",
    "Honesty and transparency",
    "Continuous improvement",
    "Convenient and secure shopping",
    "Reliable customer support",
  ];

  return (
    <main className="min-h-screen bg-white">

      {/* Hero Section */}

      <section className="relative overflow-hidden bg-gradient-to-r from-[#2B426A] to-[#01A6E4] px-4 py-24 text-center sm:py-28">
        <div className="relative z-10 mx-auto max-w-4xl">

          <span className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-semibold text-white">
            About NexaCart
          </span>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            Making Online Shopping
            <span className="block text-sky-200">
              Simple & Enjoyable
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-8 text-white/85 sm:text-lg">
            Welcome to NexaCart! We are passionate about
            making online shopping easier, more convenient,
            and enjoyable by bringing quality products
            closer to you.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#2B426A] transition hover:bg-sky-100"
            >
              Explore Products
              <FiArrowRight size={18} />
            </Link>

            <Link
              href="/contact"
              className="rounded-full border border-white/50 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Decorative Shapes */}

        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full border border-white/10" />
      </section>

      {/* Who We Are */}

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">

        {/* Visual */}

        <div className="relative">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-sky-100 to-blue-100 p-8 sm:p-12">
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">

              <div className="mb-6 flex h-28 w-28 items-center justify-center rounded-3xl bg-white text-[#01A6E4] shadow-lg">
                <FiShoppingBag size={58} />
              </div>

              <h3 className="text-3xl font-extrabold text-[#2B426A]">
                NexaCart
              </h3>

              <p className="mt-3 max-w-xs text-sm leading-6 text-gray-600">
                Your trusted destination for a convenient
                online shopping experience.
              </p>
            </div>
          </div>

          <div className="absolute -bottom-5 -right-3 rounded-2xl bg-white p-5 shadow-xl sm:-right-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-[#01A6E4]">
                <FiHeart size={22} />
              </div>

              <div>
                <p className="font-bold text-[#2B426A]">
                  Customer First
                </p>
                <p className="text-xs text-gray-500">
                  Our priority
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}

        <div className="pt-4 lg:pt-0">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#01A6E4]">
            Who We Are
          </p>

          <h2 className="mb-6 text-3xl font-extrabold leading-tight text-[#2B426A] sm:text-4xl">
            Your Everyday Shopping
            <span className="text-[#01A6E4]">
              {" "}Partner
            </span>
          </h2>

          <p className="mb-5 leading-8 text-gray-600">
            NexaCart is an online shopping platform built
            to make product discovery and purchasing
            simple and convenient. We bring different
            products together in one place so customers
            can enjoy a smooth shopping experience.
          </p>

          <p className="mb-8 leading-8 text-gray-600">
            Our goal is to build a shopping platform where
            customers can explore products, place orders,
            and shop with confidence. We continuously aim
            to improve our services and make online
            shopping better for everyone.
          </p>

          <div className="space-y-4">
            {[
              "Easy product discovery",
              "Convenient online ordering",
              "Customer-focused experience",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3"
              >
                <FiCheckCircle
                  className="shrink-0 text-[#01A6E4]"
                  size={20}
                />

                <span className="font-medium text-[#2B426A]">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}

      <section className="bg-gray-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#01A6E4]">
              Our Purpose
            </p>

            <h2 className="text-3xl font-extrabold text-[#2B426A] sm:text-4xl">
              Mission & Vision
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-500">
              We believe shopping should be simple,
              accessible, and enjoyable for everyone.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">

            {/* Mission */}

            <div className="rounded-3xl bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-10">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-[#01A6E4]">
                <FiTarget size={30} />
              </div>

              <h3 className="mb-4 text-2xl font-bold text-[#2B426A]">
                Our Mission
              </h3>

              <p className="leading-8 text-gray-600">
                Our mission is to provide a convenient,
                user-friendly, and reliable online shopping
                experience. We aim to offer quality products,
                accessible services, and customer support
                that puts shoppers first.
              </p>
            </div>

            {/* Vision */}

            <div className="rounded-3xl bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-10">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-[#01A6E4]">
                <FiEye size={30} />
              </div>

              <h3 className="mb-4 text-2xl font-bold text-[#2B426A]">
                Our Vision
              </h3>

              <p className="leading-8 text-gray-600">
                Our vision is to become a trusted online
                shopping destination where customers can
                discover products easily and enjoy a
                dependable shopping experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">

        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#01A6E4]">
            Why NexaCart
          </p>

          <h2 className="text-3xl font-extrabold text-[#2B426A] sm:text-4xl">
            Why Choose Us?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-500">
            We focus on the things that matter most
            to make your shopping experience better.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-gray-100 bg-white p-7 text-center transition duration-300 hover:-translate-y-2 hover:border-sky-100 hover:shadow-xl"
            >
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-[#01A6E4] transition group-hover:bg-[#01A6E4] group-hover:text-white">
                {feature.icon}
              </div>

              <h3 className="mb-3 text-lg font-bold text-[#2B426A]">
                {feature.title}
              </h3>

              <p className="text-sm leading-7 text-gray-500">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Values */}

      <section className="bg-[#2B426A] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-sky-300">
              What We Believe
            </p>

            <h2 className="mb-6 text-3xl font-extrabold text-white sm:text-4xl">
              Our Core Values
            </h2>

            <p className="max-w-xl leading-8 text-white/70">
              Our values guide how we serve customers,
              improve our platform, and build trust through
              every shopping experience.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {values.map((value) => (
              <div
                key={value}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-5"
              >
                <FiCheckCircle
                  size={21}
                  className="mt-0.5 shrink-0 text-sky-300"
                />

                <span className="text-sm font-medium leading-6 text-white">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action */}

      <section className="px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">

          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-[#01A6E4]">
            <FiShoppingBag size={32} />
          </div>

          <h2 className="text-3xl font-extrabold text-[#2B426A] sm:text-4xl">
            Ready to Start Shopping?
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-500">
            Explore our collection and discover a more
            convenient way to shop with NexaCart.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-[#01A6E4] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#2B426A]"
            >
              Shop Now
              <FiArrowRight size={18} />
            </Link>

            <Link
              href="/contact"
              className="rounded-full border border-[#2B426A] px-8 py-3.5 text-sm font-bold text-[#2B426A] transition hover:bg-[#2B426A] hover:text-white"
            >
              Get In Touch
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
