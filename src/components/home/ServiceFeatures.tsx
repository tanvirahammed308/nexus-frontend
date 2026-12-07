
import {
  FiTruck,
  FiHeadphones,
  FiShield,
  FiRefreshCw,
} from "react-icons/fi";

const services = [
  {
    title: "Free Delivery",
    description: "Enjoy free delivery on qualifying orders.",
    icon: FiTruck,
  },
  {
    title: "24/7 Customer Care",
    description: "Our support team is always ready to help you.",
    icon: FiHeadphones,
  },
  {
    title: "Secure Payment",
    description: "Your payments are protected and secure.",
    icon: FiShield,
  },
  {
    title: "Easy Returns",
    description: "Simple and convenient return experience.",
    icon: FiRefreshCw,
  },
];

export default function ServiceFeatures() {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mb-10 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#01A6E4]">
            The NexaCart Promise
          </span>

          <h2 className="mt-3 text-2xl font-extrabold text-[#2B426A] sm:text-3xl">
            Shopping Made Better
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-500">
            We make your shopping experience simple,
            secure and convenient with services you can trust.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <div
                key={service.title}
                className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-[#F8FAFD] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#01A6E4]/30 hover:bg-white hover:shadow-lg"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#01A6E4]/10 text-[#01A6E4] transition group-hover:bg-[#01A6E4] group-hover:text-white">
                  <Icon size={26} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#2B426A]">
                    {service.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {service.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
