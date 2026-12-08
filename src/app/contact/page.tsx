
"use client";

import { useState } from "react";
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiClock,
  FiSend,
  FiUser,
  FiMessageSquare,
} from "react-icons/fi";

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function ContactPage() {
  const [formData, setFormData] = useState<ContactForm>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Connect your contact API endpoint here.
      // This currently validates the form but does not send an email.

      setSuccessMessage(
        "Your message has been validated. Please connect the contact API to send it.",
      );

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch {
      setErrorMessage(
        "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: <FiPhone size={22} />,
      title: "Phone Number",
      details: "+880 1XXXXXXXXX",
      description: "Monday - Saturday, 9 AM - 6 PM",
    },
    {
      icon: <FiMail size={22} />,
      title: "Email Address",
      details: "support@nexacart.com",
      description: "Send us your questions anytime",
    },
    {
      icon: <FiMapPin size={22} />,
      title: "Our Location",
      details: "Bangladesh",
      description: "Serving customers across Bangladesh",
    },
    {
      icon: <FiClock size={22} />,
      title: "Working Hours",
      details: "9:00 AM - 6:00 PM",
      description: "Saturday - Thursday",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">

      {/* Hero Section */}

      <section className="relative overflow-hidden bg-gradient-to-r from-[#2B426A] to-[#01A6E4] px-4 py-20 text-center sm:py-24">
        <div className="relative z-10 mx-auto max-w-3xl">
          <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-medium text-white">
            Get In Touch
          </span>

          <h1 className="mb-5 text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
            Contact Us
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-7 text-white/90 sm:text-lg">
            Have a question, suggestion, or need help with
            your order? We are always happy to hear from you.
            Get in touch with our team today.
          </p>
        </div>

        {/* Decorative Circles */}

        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-white/10" />
      </section>

      {/* Contact Information */}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">

        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#01A6E4]">
            Contact Information
          </p>

          <h2 className="text-3xl font-bold text-[#2B426A] sm:text-4xl">
            We&apos;d Love to Hear From You
          </h2>

          <p className="mt-4 text-gray-500">
            Reach out to us through any of the following channels.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {contactInfo.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-sky-50 text-[#01A6E4]">
                {item.icon}
              </div>

              <h3 className="mb-2 font-bold text-[#2B426A]">
                {item.title}
              </h3>

              <p className="mb-2 break-words text-sm font-semibold text-[#01A6E4]">
                {item.details}
              </p>

              <p className="text-xs leading-5 text-gray-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Form */}

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">

        <div className="grid overflow-hidden rounded-3xl bg-white shadow-lg lg:grid-cols-5">

          {/* Left Content */}

          <div className="bg-[#2B426A] p-8 text-white sm:p-10 lg:col-span-2">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-sky-300">
              Let&apos;s Talk
            </p>

            <h2 className="mb-5 text-3xl font-bold">
              Send Us a Message
            </h2>

            <p className="mb-10 leading-7 text-white/75">
              We value your feedback and are committed to
              providing the best shopping experience.
              Fill out the form and our team will get back
              to you.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
                  <FiMail size={20} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Email Support
                  </h3>
                  <p className="mt-1 text-sm text-white/70">
                    support@nexacart.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
                  <FiPhone size={20} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Call Us
                  </h3>
                  <p className="mt-1 text-sm text-white/70">
                    +880 1XXXXXXXXX
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12 rounded-xl border border-white/10 bg-white/5 p-5">
              <h3 className="mb-2 font-semibold">
                Customer Satisfaction
              </h3>

              <p className="text-sm leading-6 text-white/70">
                Your satisfaction is our priority. We are
                always working to make your shopping
                experience better.
              </p>
            </div>
          </div>

          {/* Right Form */}

          <div className="p-6 sm:p-10 lg:col-span-3">
            <h2 className="mb-2 text-2xl font-bold text-[#2B426A]">
              Send Your Message
            </h2>

            <p className="mb-8 text-sm text-gray-500">
              Fill out the form below and let us know how
              we can help.
            </p>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {/* Name and Email */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-[#2B426A]"
                  >
                    Your Name
                  </label>

                  <div className="relative">
                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      required
                      className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-[#2B426A]"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                      className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/10"
                    />
                  </div>
                </div>
              </div>

              {/* Subject */}

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-[#2B426A]"
                >
                  Subject
                </label>

                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is this about?"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/10"
                />
              </div>

              {/* Message */}

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-[#2B426A]"
                >
                  Your Message
                </label>

                <div className="relative">
                  <FiMessageSquare className="absolute left-4 top-4 text-gray-400" />

                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    rows={6}
                    required
                    className="w-full resize-none rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/10"
                  />
                </div>
              </div>

              {/* Feedback */}

              {successMessage && (
                <p
                  role="status"
                  className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
                >
                  {successMessage}
                </p>
              )}

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {errorMessage}
                </p>
              )}

              {/* Submit Button */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#01A6E4] px-6 py-4 font-semibold text-white transition duration-300 hover:bg-[#2B426A] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
                <FiSend size={18} />
              </button>
            </form>
          </div>
        </div>
      </section>

    </main>
  );
}
