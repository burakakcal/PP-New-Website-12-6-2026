import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  COLLECTIONS,
  GLOBAL_CONTENT,
  HOME_CONTENT,
  INDUSTRIES_LANDING,
  SEARCH_AND_FINDER,
  convertPrice,
  formatMoney,
} from '../lib/catalog';
import { useApp } from '../lib/store';
import { Link } from '../components/Link';
import { GalleryInfoPhoto } from '../components/GalleryInfoPhoto';
import { FAQGrid, PageHero, TrustedGrid, UspRow } from '../components/Sections';

const PRODUCT_OF_INTEREST_OPTIONS = [
  'Aluminum',
  'Wood',
  'Acrylic',
  'Digital',
  'Accessible',
  'Accessories',
  'Signage',
  'Not Sure Yet',
  'Other',
];

const HOW_CAN_WE_HELP_OPTIONS = [
  'General Inquiry',
  'Product Information',
  'Customization & Branding',
  'Order Status',
  'Shipping & Delivery',
  'Product Support',
  'Warranty & Returns',
  'Other',
];

const CONTACT_RESOURCES = [
  {
    title: 'Frequently Asked Questions',
    description:
      'Find answers to common questions about our products, customization and ordering.',
    cta: 'View FAQs',
    href: '/faqs/',
    iconSrc: '/images/contact/card-faqs.png',
  },
  {
    title: 'Warranty & Returns',
    description:
      'Find information about our manufacturer warranty and return policies.',
    cta: 'View Warranty & Returns',
    href: '/warranty/',
    iconSrc: '/images/contact/card-warranty.png',
  },
  {
    title: 'Shipping Information',
    description:
      'Learn more about shipping options, packaging and international delivery.',
    cta: 'View Shipping Information',
    href: '/shipping/',
    iconSrc: '/images/contact/card-shipping.png',
  },
  {
    title: 'Buying Guides',
    description:
      'Explore expert advice to help you choose the right podium for your presentation space.',
    cta: 'Explore Buying Guides',
    href: '/buying-guides/',
    iconSrc: '/images/contact/card-buying-guides.png',
  },
];

const SOCIAL_LINKS: Array<{ label: string; href: string; svg: React.ReactNode }> = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/podium-pros-inc',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/podiumpros/',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/podiumproslecterns/',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/channel/UCqfmDSW2EyABjkO0d9uK9FQ/featured',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

/* ================= CONTACT PAGE (/contact-us/) ================= */
export const ContactPage: React.FC = () => {
  const { showToast } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    phone: '',
    productOfInterest: '',
    inquiryType: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast('Message sent to our Barrie, ON team');
  };

  return (
    <div>
      {/* Hero */}
      <PageHero
        title="Contact Us"
        image="/images/contact/hero-acrylic-office.webp"
        imagePosition="object-[55%_center]"
        buttonLabel=""
        titleMaxWidth="max-w-none"
      />

      {/* Get in Touch — 5 Direct Contact Cards */}
      <section className="pp-inset py-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(22px,2.4vw,38px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Get in Touch.
          </h2>
          <p className="mt-2.5 text-pp-20 text-[#10112A]/75 leading-relaxed max-w-[46em]">
            Connect directly with our team. We&apos;re happy to answer your questions and help you
            find the right solution.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Call Us */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-4">
                <Phone className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#10112A]">Call Us</h3>
              <div className="mt-3 space-y-1.5">
                <a
                  href="tel:+18557396745"
                  className="block text-base font-semibold text-[#136EB4] hover:text-[#2490E3] hover:underline tabular-nums"
                >
                  1-855-739-6745
                </a>
                <a
                  href="tel:+17057396745"
                  className="block text-base font-medium text-[#10112A]/85 hover:text-[#136EB4] hover:underline tabular-nums"
                >
                  705-739-6745
                </a>
              </div>
            </div>
          </div>

          {/* Email Us */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-4">
                <Mail className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#10112A]">Email Us</h3>
              <div className="mt-3">
                <a
                  href="mailto:info@podiumpros.com"
                  className="text-base font-semibold text-[#136EB4] hover:text-[#2490E3] hover:underline break-all"
                >
                  info@podiumpros.com
                </a>
              </div>
            </div>
          </div>

          {/* Head Office */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#10112A]">Head Office</h3>
              <address className="not-italic mt-3 text-sm sm:text-base text-[#10112A]/80 leading-relaxed">
                353 Saunders Road, Unit 10
                <br />
                Barrie, ON L4N 9A3 Canada
              </address>
            </div>
            <div className="mt-4">
              <a
                href="https://www.google.com/maps/search/?api=1&query=353+Saunders+Road+Unit+10+Barrie+ON+L4N+9A3+Canada"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] hover:underline"
              >
                Get Directions
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Business Hours */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#10112A]">Business Hours</h3>
              <p className="mt-3 text-sm sm:text-base text-[#10112A]/85 leading-relaxed">
                Monday – Friday
                <br />
                <span className="tabular-nums">8:00 AM – 5:00 PM ET</span>
              </p>
            </div>
          </div>

          {/* Connect With Us */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7 flex flex-col justify-between sm:col-span-2 lg:col-span-2">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-4">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#10112A]">Connect With Us</h3>
              <p className="mt-2 text-sm text-[#10112A]/75 max-w-md">
                Follow our latest lectern installations, customization highlights, and product updates.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#F8F9FA] border border-[#D8E0EA] text-sm font-medium text-[#10112A] hover:border-[#2490E3] hover:text-[#136EB4] transition-colors"
                >
                  {s.svg}
                  <span>{s.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form: "How Can We Help?" */}
      <section className="pp-inset pb-[clamp(48px,5.2vw,96px)]">
        <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-[clamp(24px,3.6vw,56px)]">
          <div className="max-w-3xl mb-8">
            <h2 className="text-pp-40 font-semibold text-[#10112A] pp-balance">
              How Can We Help?
            </h2>
            <p className="mt-2.5 text-pp-18 text-[#10112A]/75 leading-relaxed">
              Tell us a little about what you&apos;re looking for, and a member of our team will be
              in touch.
            </p>
          </div>

          {submitted ? (
            <div className="bg-[#F8F9FA] border border-[#D8E0EA] pp-radius py-12 px-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#136EB4] mx-auto" />
              <h3 className="text-2xl font-semibold text-[#10112A]">
                Thank you, {form.firstName || 'friend'}!
              </h3>
              <p className="text-base text-[#10112A]/80 max-w-lg mx-auto leading-relaxed">
                Our team in Barrie, Ontario has received your message and will respond during
                business hours (Monday – Friday, 8:00 AM – 5:00 PM ET).
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link href="/products/" className="pp-btn-primary">
                  Explore Collections
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      firstName: '',
                      lastName: '',
                      company: '',
                      email: '',
                      phone: '',
                      productOfInterest: '',
                      inquiryType: '',
                      message: '',
                    });
                  }}
                  className="pp-btn-outline cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-first-name"
                    className="block text-sm font-semibold text-[#10112A] mb-1.5"
                  >
                    First Name <span className="text-[#136EB4]">*</span>
                  </label>
                  <input
                    id="contact-first-name"
                    type="text"
                    required
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-last-name"
                    className="block text-sm font-semibold text-[#10112A] mb-1.5"
                  >
                    Last Name <span className="text-[#136EB4]">*</span>
                  </label>
                  <input
                    id="contact-last-name"
                    type="text"
                    required
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label
                    htmlFor="contact-company"
                    className="block text-sm font-semibold text-[#10112A] mb-1.5"
                  >
                    Company / Organization
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-[#10112A] mb-1.5"
                  >
                    Email <span className="text-[#136EB4]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-semibold text-[#10112A] mb-1.5"
                  >
                    Phone
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-product"
                    className="block text-sm font-semibold text-[#10112A] mb-1.5"
                  >
                    Product of Interest <span className="text-[#136EB4]">*</span>
                  </label>
                  <select
                    id="contact-product"
                    required
                    value={form.productOfInterest}
                    onChange={(e) => setForm({ ...form, productOfInterest: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                  >
                    <option value="" disabled>
                      Select One
                    </option>
                    {PRODUCT_OF_INTEREST_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="contact-inquiry"
                    className="block text-sm font-semibold text-[#10112A] mb-1.5"
                  >
                    How Can We Help? <span className="text-[#136EB4]">*</span>
                  </label>
                  <select
                    id="contact-inquiry"
                    required
                    value={form.inquiryType}
                    onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                  >
                    <option value="" disabled>
                      Select One
                    </option>
                    {HOW_CAN_WE_HELP_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-[#10112A] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share details about your space, timeline, finishes, or questions..."
                  className="w-full p-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm text-[#10112A] focus:border-[#2490E3] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#10112A]/70">
                  By submitting this form, you acknowledge our{' '}
                  <Link
                    href="/privacy-policy/"
                    className="font-semibold text-[#136EB4] hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
                <button type="submit" className="pp-btn-primary cursor-pointer self-start sm:self-auto">
                  Send Message
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Find what you're looking for — 4 Resource Cards */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(20px,2.2vw,36px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Find what you&apos;re looking for.
          </h2>
          <p className="mt-2.5 text-pp-20 text-[#10112A]/75 leading-relaxed max-w-[48em]">
            Explore our helpful resources for answers to common questions, product information and
            purchasing guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CONTACT_RESOURCES.map((item) => (
            <div
              key={item.title}
              className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#136EB4] flex items-center justify-center mb-5 p-2.5">
                  <img
                    src={item.iconSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="text-lg font-semibold text-[#10112A] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#10112A]/75 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#D8E0EA]">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] hover:underline"
                >
                  {item.cta}
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Canadian roots. Worldwide connections. */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(20px,2.2vw,36px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Canadian roots. Worldwide connections.
          </h2>
          <p className="mt-2.5 text-pp-20 text-[#10112A]/75 leading-relaxed max-w-[48em]">
            Based in Barrie, Ontario, our Canadian manufacturing facility serves customers across
            North America and around the world.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="pp-radius overflow-hidden border border-[#D8E0EA] bg-[#EEF2F6] min-h-[300px] lg:min-h-[380px]">
            <img
              src="/images/contact/storefront-and-van.webp"
              alt="Podium Pros storefront and delivery van in Barrie, Ontario"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="pp-radius overflow-hidden border border-[#D8E0EA] bg-[#EEF2F6] min-h-[320px] lg:min-h-[380px]">
            <iframe
              title="Podium Pros Head Office — 353 Saunders Road, Unit 10, Barrie, ON"
              src="https://maps.google.com/maps?q=353%20Saunders%20Road%20Unit%2010%20Barrie%20ON%20L4N%209A3%20Canada&t=&z=14&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[320px] border-0"
            />
          </div>
        </div>
      </section>

      {/* CTA Banner: Let's create something exceptional */}
      <section className="pp-inset pb-[clamp(24px,3vw,48px)]">
        <div className="relative overflow-hidden pp-radius bg-[#10112A] text-[#F8F9FA] px-[clamp(24px,4vw,64px)] py-[clamp(36px,4.2vw,68px)]">
          <img
            src="/assets/aistudio/podium-in-office-meeting-5_3ebdd13f.webp"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,17,42,0.92) 0%, rgba(16,17,42,0.75) 55%, rgba(16,17,42,0.45) 100%)',
            }}
          />
          <div className="relative z-10 max-w-3xl">
            <h2 className="text-pp-40 font-semibold leading-[1.16] pp-balance">
              Let&apos;s create something exceptional
            </h2>
            <p className="mt-3.5 text-pp-20 text-[#F8F9FA]/88 leading-relaxed max-w-[36em]">
              Trust Podium Pros lecterns to provide integrated design options for your polished,
              professional events.
            </p>
            <div className="mt-7">
              <Link href="/products/" className="pp-btn-primary">
                Explore Collections
              </Link>
            </div>
          </div>
        </div>
      </section>

      <UspRow />
    </div>
  );
};


/* ================= FULL CART PAGE (/cart/) ================= */
export const CartPage: React.FC = () => {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartSubtotalCad,
    currency,
    addSavedQuote,
    navigate,
  } = useApp();
  const [quoteId, setQuoteId] = useState<string | null>(null);

  const subtotal = convertPrice(cartSubtotalCad, currency);

  return (
    <div style={{ paddingTop: 'var(--pp-header-h)' }}>
      <section className="pp-inset py-[clamp(40px,4.5vw,76px)]">
        <h1 className="text-pp-45 font-semibold text-[#10112A] mb-8">
          Your Cart &amp; Quote Summary
        </h1>

        {quoteId ? (
          <div className="bg-[#EEF2F6] pp-radius p-10 text-center max-w-2xl mx-auto space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#136EB4] mx-auto" />
            <h2 className="text-2xl font-semibold">Quote #{quoteId} Submitted</h2>
            <p className="text-base text-[#10112A]/80">
              Our team will prepare your formal mockup and shipping estimate. Production never
              starts without your written approval.
            </p>
            <Link href="/login/" className="pp-btn-primary">
              Track Quote in Account
            </Link>
          </div>
        ) : cart.length === 0 ? (
          <div className="bg-[#EEF2F6] pp-radius p-12 text-center space-y-4">
            <p className="text-lg font-medium text-[#10112A]/80">Your cart is empty.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/products/" className="pp-btn-primary">Browse Collections</Link>
              <Link href="/configure/" className="pp-btn-outline">Launch Configurator</Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-start">
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.key}
                  className="bg-[#EEF2F6] pp-radius p-5 flex flex-col sm:flex-row sm:items-center gap-5 border border-[#D8E0EA]"
                >
                  <div className="w-24 h-24 rounded-xl bg-[#FDFDFE] p-2 flex items-center justify-center shrink-0">
                    {item.image && (
                      <img src={item.image} alt={item.name} className="max-h-full w-auto object-contain" />
                    )}
                  </div>
                  <div className="flex-1">
                    <Link href={item.href} className="text-lg font-semibold text-[#136EB4] hover:underline">
                      {item.name}
                    </Link>
                    {item.finish && <p className="text-xs text-[#10112A]/70 mt-1">{item.finish}</p>}
                    <p className="text-sm font-semibold text-[#10112A] mt-2 tabular-nums">
                      {formatMoney(convertPrice(item.priceCad, currency), currency)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={item.quantity}
                      onChange={(e) => updateCartQty(item.key, Number(e.target.value))}
                      aria-label={`Quantity for ${item.name}`}
                      className="w-16 h-10 rounded-lg border border-[#D8E0EA] bg-[#F8F9FA] text-center font-semibold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#10112A]/50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#EEF2F6] pp-radius p-6 sm:p-8 border border-[#D8E0EA] space-y-4">
              <h2 className="text-xl font-semibold">Order / Quote Summary</h2>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#D8E0EA]">
                <span>Estimated Subtotal</span>
                <span className="text-[#136EB4] tabular-nums">{formatMoney(subtotal, currency)}</span>
              </div>
              <p className="text-xs text-[#10112A]/75 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#136EB4] shrink-0 mt-0.5" />
                <span>
                  Custom branding mockups are prepared before manufacturing. Production never starts
                  without your written sign-off.
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  const q = addSavedQuote({
                    modelName: cart.map((i) => `${i.quantity}× ${i.name}`).join(', '),
                    finish: cart[0].finish || 'Standard Factory Finish',
                    accessories: ['Standard Wiring'],
                    estimatedCad: cartSubtotalCad,
                  });
                  setQuoteId(q.id);
                  clearCart();
                }}
                className="pp-btn-primary w-full cursor-pointer"
              >
                Submit Quote &amp; Mockup Request
              </button>
              <button
                type="button"
                onClick={() => navigate('/products/')}
                className="pp-btn-outline w-full cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </section>
      <UspRow />
    </div>
  );
};

/* ================= CUSTOMER ACCOUNT & SAVED QUOTES (/login/) ================= */
export const AccountPage: React.FC = () => {
  const { user, loginDemoUser, logoutDemoUser, savedQuotes, currency } = useApp();
  const [email, setEmail] = useState('events@mapleleafconvention.ca');
  const [name, setName] = useState('Jordan Taylor');
  const [acctQuery, setAcctQuery] = useState('');
  const [acctReplies, setAcctReplies] = useState<Array<{ from: 'bot' | 'user'; text: string }>>([
    {
      from: 'bot',
      text: 'Welcome back! I can check status on your saved quotes, mockup approvals, or identify matching accessories for your past podium orders.',
    },
  ]);

  const handleAcctChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acctQuery.trim()) return;
    const q = acctQuery.trim();
    const latest = savedQuotes[0];
    const reply = q.toLowerCase().includes('status') || q.toLowerCase().includes('order') || q.toLowerCase().includes('quote')
      ? `Your latest quote ${latest?.id || 'PPQ-2026-4108'} (${latest?.modelName || 'VH1 Deluxe Lectern'}) is currently marked "${latest?.status || 'Mockup Approved'}".`
      : `For your VH1 Deluxe and CS2 Digital units, compatible accessories include the Audiotechnica 18.9" Gooseneck Mic (U859QL), 12" LED Reading Light, and ATA Flight Road Cases.`;
    setAcctReplies((prev) => [...prev, { from: 'user', text: q }, { from: 'bot', text: reply }]);
    setAcctQuery('');
  };

  return (
    <div style={{ paddingTop: 'var(--pp-header-h)' }}>
      <section className="pp-inset py-[clamp(44px,5vw,84px)]">
        {!user ? (
          <div className="max-w-lg mx-auto bg-[#EEF2F6] pp-radius p-8 sm:p-10 border border-[#D8E0EA] space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#136EB4]">Customer Portal</p>
              <h1 className="text-3xl font-semibold text-[#10112A] mt-1">
                Log In or Access Saved Quotes
              </h1>
              <p className="text-sm text-[#10112A]/75 mt-2">
                Sign in to review past orders, approve custom branding proofs, and access
                organization CAD/USD pricing.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loginDemoUser(email, name);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm"
                />
              </div>
              <button type="submit" className="pp-btn-primary w-full cursor-pointer">
                Sign In to Customer Portal
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D8E0EA]">
              <div>
                <p className="text-sm font-semibold text-[#136EB4]">{user.organization}</p>
                <h1 className="text-pp-40 font-semibold text-[#10112A]">
                  Welcome, {user.name}
                </h1>
                <p className="text-sm text-[#10112A]/70">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={logoutDemoUser}
                className="pp-btn-outline text-sm cursor-pointer self-start"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-8 items-start">
              {/* Saved Quotes & Orders */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold text-[#10112A]">
                    Saved Quotes &amp; Orders
                  </h2>
                  <Link href="/configure/" className="text-sm font-semibold text-[#136EB4] hover:underline">
                    + New Configuration
                  </Link>
                </div>

                {savedQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="bg-[#EEF2F6] pp-radius p-6 border border-[#D8E0EA] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#136EB4]">
                        <FileText className="w-4 h-4" />
                        <span className="font-mono">{q.id}</span>
                        <span className="text-[#10112A]/50">·</span>
                        <span className="text-[#10112A]/70">{q.date}</span>
                      </div>
                      <span className="text-xs font-semibold text-[#10112A] bg-[#F8F9FA] px-3 py-1 rounded-md border border-[#D8E0EA]">
                        {q.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#10112A]">{q.modelName}</h3>
                    <p className="text-sm text-[#10112A]/75">{q.finish}</p>
                    <p className="text-xs text-[#10112A]/65">
                      Accessories: {q.accessories.join(', ')}
                    </p>
                    <div className="pt-2 flex items-center justify-between border-t border-[#D8E0EA]/70">
                      <span className="text-base font-bold text-[#136EB4] tabular-nums">
                        {formatMoney(convertPrice(q.estimatedCad, currency), currency)}
                      </span>
                      <Link href="/contact-us/" className="text-xs font-semibold text-[#136EB4] hover:underline">
                        Contact Mockup Specialist →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Account Order & Product Lookup Assistant (lives only in logged-in account area per client spec) */}
              <div className="bg-[#EEF2F6] pp-radius p-6 border border-[#D8E0EA] flex flex-col">
                <div className="flex items-center gap-2.5 mb-3">
                  <MessageSquare className="w-5 h-5 text-[#136EB4]" />
                  <h2 className="text-lg font-semibold text-[#10112A]">
                    Order &amp; Product Assistant
                  </h2>
                </div>
                <p className="text-xs text-[#10112A]/70 mb-4">
                  Available exclusively in your customer portal for order lookup and compatible
                  accessory identification.
                </p>

                <div className="space-y-3 max-h-[260px] overflow-y-auto mb-4">
                  {acctReplies.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl text-sm leading-relaxed ${
                        m.from === 'user'
                          ? 'bg-[#136EB4] text-[#F8F9FA] ml-6'
                          : 'bg-[#F8F9FA] text-[#10112A] border border-[#D8E0EA] mr-6'
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAcctChat} className="flex gap-2">
                  <input
                    type="text"
                    value={acctQuery}
                    onChange={(e) => setAcctQuery(e.target.value)}
                    placeholder="Ask about quote status or accessories..."
                    className="flex-1 h-10 px-3.5 rounded-full bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send"
                    className="w-10 h-10 rounded-full bg-[#136EB4] text-[#F8F9FA] flex items-center justify-center hover:bg-[#2490E3] cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </section>
      <UspRow />
    </div>
  );
};

/* ================= STORY / CASE STUDIES / GALLERY / SUPPORT CONTENT PAGES ================= */
export const InfoContentPage: React.FC<{ slug: string }> = ({ slug }) => {
  const clean = slug.replace(/^\/+|\/+$/g, '');

  if (clean === 'case-studies') {
    return (
      <div>
        <PageHero
          eyebrow="Featured Projects"
          title="Case Studies"
          image="/images/industries/landing/case-2.webp"
          buttonLabel="Start Your Project"
          buttonHref="/contact-us/"
        />
        <section className="pp-inset py-[clamp(44px,5vw,88px)] space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {INDUSTRIES_LANDING.caseStudies.cards.map((c) => (
              <div key={c.title} className="bg-[#EEF2F6] pp-radius overflow-hidden flex flex-col">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <h2 className="text-xl font-semibold text-[#10112A] leading-snug">{c.title}</h2>
                  <p className="mt-3 text-sm text-[#10112A]/75 leading-relaxed">
                    Custom-manufactured in Canada with venue-matched finishes, integrated AV
                    connectivity, and white-glove delivery.
                  </p>
                  <div className="mt-5">
                    <Link href="/configure/" className="text-sm font-semibold text-[#136EB4] hover:underline">
                      Build a similar lectern →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <TrustedGrid />
        <UspRow />
      </div>
    );
  }

  if (clean === 'blog') {
    const articles = SEARCH_AND_FINDER.search.sections[2].articles || [];
    return (
      <div>
        <PageHero
          eyebrow="Resources"
          title="Podium Pros Journal &amp; Guides"
          image="/images/articles/blog-spring-events.webp"
          buttonLabel="Find Your Podium"
          buttonHref="/find-your-podium/"
        />
        <section className="pp-inset py-[clamp(44px,5vw,88px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {articles.map((art) => (
              <article key={art.title} className="bg-[#EEF2F6] pp-radius overflow-hidden flex flex-col">
                <div className="aspect-[16/9] overflow-hidden">
                  <img src={art.image} alt={art.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#136EB4] mb-2">Presentation Design · 2026</p>
                    <h2 className="text-2xl font-semibold text-[#10112A] leading-snug">{art.title}</h2>
                    <p className="mt-3 text-base text-[#10112A]/80 leading-relaxed">{art.excerpt}</p>
                  </div>
                  <div className="mt-6">
                    <Link href="/products/" className="pp-btn-primary text-sm">
                      Explore Featured Lecterns
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
        <UspRow />
      </div>
    );
  }

  if (clean === 'photo-gallery' || clean === 'video-gallery') {
    const galleryPhotos = [
      ...HOME_CONTENT.instagram.photos.map((p) => ({ src: p.img, alt: p.alt })),
      ...COLLECTIONS.aluminum.spotlight.photos.map((src, i) => ({ src, alt: `Aluminum installation ${i + 1}` })),
      ...COLLECTIONS.wood.spotlight.photos.map((src, i) => ({ src, alt: `Wood installation ${i + 1}` })),
      ...COLLECTIONS.digital.spotlight.photos.map((src, i) => ({ src, alt: `Digital podium ${i + 1}` })),
    ];
    return (
      <div>
        <PageHero
          eyebrow="Resources"
          title={clean === 'video-gallery' ? 'Video Gallery' : 'Photo Gallery'}
          image="/images/home/hero/slide-3.webp"
          buttonLabel="Design Your Own Podium"
          buttonHref="/configure/"
        />
        <section className="pp-inset py-[clamp(44px,5vw,88px)] space-y-10">
          {clean === 'video-gallery' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#EEF2F6] pp-radius overflow-hidden">
                <video
                  src="/images/home/about-banner.mp4"
                  poster="/images/home/about-banner-poster.webp"
                  controls
                  className="w-full aspect-video object-cover bg-[#10112A]"
                />
                <div className="p-5">
                  <h2 className="text-xl font-semibold">Designed and Manufactured in Canada</h2>
                  <p className="text-sm text-[#10112A]/75 mt-1">
                    Inside our Barrie, Ontario manufacturing facility.
                  </p>
                </div>
              </div>
              <div className="bg-[#EEF2F6] pp-radius overflow-hidden">
                <video
                  src="/images/home/hero/slide-1.mp4"
                  poster="/images/home/hero/slide-1-poster.webp"
                  controls
                  className="w-full aspect-video object-cover bg-[#10112A]"
                />
                <div className="p-5">
                  <h2 className="text-xl font-semibold">Ready To Take The Stage</h2>
                  <p className="text-sm text-[#10112A]/75 mt-1">
                    Custom lecterns in action across international venues and events.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {galleryPhotos.map((p, idx) => (
              <GalleryInfoPhoto
                key={`${p.src}-${idx}`}
                src={p.src}
                alt={p.alt}
                className="aspect-square pp-radius"
                imgClassName="group-hover:scale-105 transition-transform duration-300"
              />
            ))}
          </div>
        </section>
        <UspRow />
      </div>
    );
  }

  // Generic rich editorial / support page (About, Made in Canada, Innovation, Giving Back, Distributors, Customizations, Shipping, Returns, Warranty, FAQs, etc.)
  const PAGE_COPY: Record<
    string,
    { eyebrow: string; title: string; lead: string; body: string[]; heroImg: string }
  > = {
    'about-us': {
      eyebrow: 'Why Podium Pros',
      title: 'Designed and Manufactured in Canada',
      lead: 'Over 25 years of specialized craftsmanship goes into every podium we build.',
      body: [
        'Founded by former AV professional Tony Montes, Podium Pros combines real-world event production insight with precision Canadian manufacturing in Barrie, Ontario.',
        'Every lectern ships fully assembled, pre-wired to your AV requirements, and backed by responsive, human support across North America and worldwide.',
      ],
      heroImg: '/images/home/about-banner-poster.webp',
    },
    'made-in-canada': {
      eyebrow: 'Why Podium Pros',
      title: 'Proudly Made in Canada',
      lead: 'Built start-to-finish in Barrie, Ontario with commercial-grade materials.',
      body: [
        'From custom anodized aluminum extrusions and architectural hardwoods to optical-grade acrylic and motorized accessibility systems, every stage of fabrication happens under our roof.',
        'Local manufacturing ensures tight quality tolerances, fast turnaround times, and bespoke customization without overseas delays.',
      ],
      heroImg: '/images/home/about-banner-poster.webp',
    },
    customizations: {
      eyebrow: 'Bespoke Design',
      title: 'Customizations & Branding',
      lead: 'Make your podium an unmistakable extension of your organization.',
      body: [
        'Personalize finishes, stain colours, interchangeable magnetic signage, illuminated logos, integrated monitors, and custom AV connector panels.',
        'Use our 5-step interactive Configurator to upload your logo and receive a formal engineering proof before production begins.',
      ],
      heroImg: '/images/collections/digital/configurator-tile.webp',
    },
    innovation: {
      eyebrow: 'Why Podium Pros',
      title: 'Engineering Innovation',
      lead: 'Motorized accessibility, integrated 4K digital displays, and modular AV design.',
      body: [
        'We continually refine our lecterns for the way modern venues operate—from Bluetooth-controlled 27″–40″ motorized height adjustment to clean, concealed cable routing and tool-free signage swaps.',
      ],
      heroImg: '/images/collections/digital/hero.webp',
    },
    'giving-back': {
      eyebrow: 'Why Podium Pros',
      title: 'Giving Back & Inclusive Stages',
      lead: 'Empowering every speaker to command the stage with dignity and confidence.',
      body: [
        'We are proud to partner with hospitals, rehabilitation centres like Holland Bloorview, schools, and community organizations to make presentation spaces accessible for all.',
      ],
      heroImg: '/images/collections/accessible/hero.webp',
    },
    distributors: {
      eyebrow: 'Partner Network',
      title: 'Authorized Distributors & AV Integrators',
      lead: 'Dedicated trade pricing, CAD drawings, and white-label quoting support.',
      body: [
        'We work closely with AV rental houses, system integrators, and hospitality procurement groups across Canada and the United States. Reach out to establish a distributor account.',
      ],
      heroImg: '/images/industries/audio-visual/hero.webp',
    },
    shipping: {
      eyebrow: 'Support',
      title: 'Shipping & Delivery',
      lead: 'Stage-ready delivery, fully assembled from Barrie, Ontario across North America.',
      body: [
        'Every lectern is custom-crated or blanket-wrapped to arrive ready to roll straight onto your stage. Both CAD and USD cross-border freight coordination is handled seamlessly by our logistics team.',
      ],
      heroImg: '/images/collections/accessories/split-protect-your-investment.webp',
    },
    returns: {
      eyebrow: 'Support',
      title: 'Returns & Order Approvals',
      lead: 'Confidence built into every custom order.',
      body: [
        'Because every custom podium is approved via written mockup before manufacturing starts, you know exactly what you will receive. Standard non-custom accessories may be returned within 30 days.',
      ],
      heroImg: '/images/collections/aluminum/hero.webp',
    },
    warranty: {
      eyebrow: 'Support',
      title: 'Canadian Craftsmanship Warranty',
      lead: 'Built for decades of daily conferences, lectures, and live productions.',
      body: [
        'Podium Pros lecterns are backed by comprehensive structural and component coverage, with replacement parts and upgrades stocked directly in Barrie, Ontario.',
      ],
      heroImg: '/images/collections/wood/hero.webp',
    },
    faqs: {
      eyebrow: 'Support',
      title: 'Help Centre & FAQs',
      lead: 'Answers to the most common questions about materials, branding, shipping, and AV.',
      body: [
        'Need specific technical drawings or custom dimensions? Our team is one call away at 1-855-739-6745.',
      ],
      heroImg: '/images/collections/landing/hero.webp',
    },
  };

  const info = PAGE_COPY[clean] || {
    eyebrow: 'Podium Pros',
    title: clean
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' '),
    lead: 'Designed and manufactured in Canada for world-class presentation spaces.',
    body: [
      'Explore our full line of Aluminum, Wood, Acrylic, Digital, and Wheelchair-Accessible lecterns, or launch our 5-step interactive Configurator to design a podium tailored to your venue.',
    ],
    heroImg: '/images/collections/landing/hero.webp',
  };

  return (
    <div>
      <PageHero
        eyebrow={info.eyebrow}
        title={info.title}
        image={info.heroImg}
        buttonLabel="Design Your Own Podium"
        buttonHref="/configure/"
      />
      <section className="pp-inset py-[clamp(44px,5vw,84px)] max-w-4xl">
        <h2 className="text-pp-35 font-medium text-[#10112A] leading-snug pp-balance">
          {info.lead}
        </h2>
        <div className="mt-6 space-y-4 text-pp-20 text-[#10112A]/80 leading-relaxed">
          {info.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/products/" className="pp-btn-primary">
            Explore All Podiums
          </Link>
          <Link href="/contact-us/" className="pp-btn-outline">
            Contact Our Team
          </Link>
        </div>
      </section>
      <FAQGrid items={COLLECTIONS._landing.faq} />
      <UspRow />
    </div>
  );
};
