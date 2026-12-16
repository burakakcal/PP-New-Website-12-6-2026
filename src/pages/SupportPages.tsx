import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Globe,
  Mail,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { Link } from '../components/Link';
import { UspRow } from '../components/Sections';
import { useApp } from '../lib/store';

/* ================= SHARED SUPPORT HERO ================= */
const SupportHero: React.FC<{
  title: string;
  subtitle: string;
  image?: string;
  imagePosition?: string;
}> = ({ title, subtitle, image, imagePosition = 'object-center' }) => (
  <section
    className="relative overflow-hidden bg-[#10112A] text-[#F8F9FA] pp-inset flex flex-col justify-end min-h-[clamp(280px,24vw,420px)] pb-[clamp(36px,4vw,64px)]"
    style={{ paddingTop: 'calc(var(--pp-header-h) + clamp(32px, 3.5vw, 60px))' }}
  >
    {image && (
      <>
        <img
          src={image}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover ${imagePosition}`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,17,42,0.88) 0%, rgba(16,17,42,0.72) 52%, rgba(16,17,42,0.34) 100%)',
          }}
        />
      </>
    )}
    <div className="relative z-10 max-w-5xl">
      <h1 className="text-pp-hero-57 font-semibold leading-[1.15]">{title}</h1>
      <p className="mt-3.5 text-pp-20 text-[#F8F9FA]/88 leading-relaxed max-w-[44em]">{subtitle}</p>
    </div>
  </section>
);

/* ================= SHARED "WE'RE HERE TO HELP." BLOCK ================= */
const SupportHelpBlock: React.FC = () => (
  <section className="pp-inset pb-[clamp(24px,3vw,48px)]">
    <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius px-[clamp(24px,3.6vw,56px)] py-[clamp(32px,4vw,56px)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      <div className="max-w-2xl">
        <h2 className="text-pp-35 font-semibold text-[#10112A] pp-balance">
          We&apos;re here to help.
        </h2>
        <p className="mt-2.5 text-pp-18 text-[#10112A]/80 leading-relaxed">
          Have questions or need assistance? Our team is happy to assist.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <Link href="/contact-us/" className="pp-btn-primary">
          Contact Our Team
        </Link>
        <a href="tel:+18557396745" className="pp-btn-outline tabular-nums">
          <Phone className="w-4 h-4 shrink-0" />
          Call 1-855-739-6745
        </a>
      </div>
    </div>
  </section>
);

/* =====================================================================
   02. SHIPPING PAGE (/shipping/)
   ===================================================================== */
const SHIPPING_OVERVIEW_CARDS = [
  {
    title: 'Canada & USA',
    text: 'Freight delivery to most Canadian and US destinations through our preferred shipping partner.',
    icon: Truck,
  },
  {
    title: 'International Shipping',
    text: 'Shipping beyond Canada and the United States can be arranged using a freight forwarder.',
    icon: Globe,
  },
  {
    title: 'Local Courier & Parcel',
    text: 'Same-day GTA courier options for eligible lecterns, with parcel delivery for individual accessories.',
    icon: Package,
  },
];

const PACKAGING_CARDS = [
  {
    title: 'Carton Packaging',
    image: '/images/support/carton-packaging.jpg',
    alt: 'Podium Pros corrugated carton packaging secured on a shipping pallet',
  },
  {
    title: 'Wooden Crate Packaging',
    image: '/images/support/wooden-crate.jpg',
    alt: 'Custom-built Podium Pros wooden shipping crates',
  },
  {
    title: 'Road Case Packaging',
    image: '/images/support/road-case-packaging.jpg',
    alt: 'Podium Pros heavy-duty ATA flight road case on casters',
  },
];

interface FreightOption {
  id: string;
  label: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
}

const FREIGHT_OPTIONS: FreightOption[] = [
  {
    id: 'standard',
    label: 'Standard Freight',
    description:
      'Standard freight service is used for wooden podiums and orders shipping to locations outside the Greater Toronto Area. Depending on the product, freight shipments are securely packaged in corrugated cartons or wooden crates and placed on pallets for transportation. Deliveries are made using a full-size semi-trailer truck or a smaller lift-gate truck, depending on the delivery service selected.',
    specs: [
      {
        label: 'Transit Time',
        value: 'To be confirmed based on destination and delivery service.',
      },
      {
        label: 'Delivery Location',
        value: 'Designated loading dock or receiving area.',
      },
      {
        label: 'Loading Dock Required',
        value: 'YES, unless lift-gate delivery service is requested.',
      },
      {
        label: 'Inside Handling Included',
        value: 'NO. Must be requested separately.',
      },
    ],
  },
  {
    id: 'lift-gate',
    label: 'Lift-Gate Delivery',
    description:
      'This delivery service includes a truck equipped with a hydraulic lift-gate for lowering the pallet/crate to ground level. This service is required at time of delivery if a raised loading dock is non-existent or unavailable and the location does not have sufficient equipment to offload the merchandise from the truck. Onsite staff must be available to receive the freight from the truck and bring it inside the building from the loading area.',
    specs: [
      { label: 'Transit Time', value: '2-7 Business Days' },
      { label: 'Delivery Location', value: 'Ground Level; Outside of Building' },
      { label: 'Required When Loading Dock is Unavailable', value: 'YES' },
    ],
  },
  {
    id: 'inside',
    label: 'Inside Delivery',
    description:
      "Inside Delivery is required when the driver must deliver freight beyond the designated receiving area, to a location not immediately accessible from the truck, or to a floor other than ground level. This service is also required when the packaged freight exceeds the width or height of the receiving door and must be broken down to complete the delivery. For deliveries to upper or lower floors, a suitable freight elevator must be available to accommodate the carrier's standard freight handling equipment, such as a hand truck. The elevator must be accessible to the carrier at no additional charge. Inside Delivery also applies to pickups outside the designated shipping or receiving area.",
    specs: [
      { label: 'Transit Time', value: '2-7 Business Days' },
      { label: 'Delivery Location', value: 'Inside Building Away From Receiving Area' },
      { label: 'Required for Delivery Inside Building Other Than Ground Floor', value: 'Yes' },
    ],
  },
  {
    id: 'appointment',
    label: 'Appointment Delivery',
    description:
      'Appointment service is available if the delivery location requires the establishment of an appointment prior to attempting delivery that is time and date specific. This service is recommended when booking inside handling service, specifically if the delivery location is in an office building suite with security and no staff on-site to assist at the loading/receiving area.',
    specs: [
      { label: 'Transit Time', value: '3-12 Business Days' },
      {
        label: 'Delivery Location',
        value:
          'Loading dock if standard or tail-gate delivery service requested. Inside building if inside handling service requested.',
      },
      { label: 'Recommended With Inside Handling Service', value: 'YES' },
    ],
  },
  {
    id: 'limited-access',
    label: 'Limited Access Delivery',
    description:
      'This service is required for any freight delivery being made to a school, church, camp, farm, or residential location. This service is recommended when booking inside handling service, specifically if the delivery location is in an office building suite with security and no staff on-site to assist at the loading/receiving area.',
    specs: [
      { label: 'Transit Time', value: '3-12 Business Days' },
      {
        label: 'Required When Booking Delivery to the Following',
        value: 'School, Church, Camp, Farm, Residence, Office Building Suite',
      },
      { label: 'Recommended with inside handling service', value: 'YES' },
    ],
  },
];

const PREP_STEPS = [
  {
    step: '01',
    title: 'Confirm Your Receiving Area',
    text: 'Determine whether your location has a suitable loading dock or requires a truck with a hydraulic lift.',
  },
  {
    step: '02',
    title: 'Check Your Clearances',
    text: 'Doorways and access routes generally need to be at least 36 inches wide. Allow additional space around corners and stairways.',
  },
  {
    step: '03',
    title: 'Arrange for Someone to Receive Your Order',
    text: 'Ensure someone is available to accept your freight shipment and assist with receiving it as needed.',
  },
  {
    step: '04',
    title: 'Inspect Your Shipment',
    text: 'Check for visible damage before signing the delivery receipt and document any concerns with the carrier.',
  },
];

const SHIPPING_FAQ_GROUPS: Array<{
  group: string;
  items: Array<{ q: string; a: string }>;
}> = [
  {
    group: 'General Shipping',
    items: [
      {
        q: 'Where do you ship?',
        a: 'We deliver to most locations in Canada and the United States. Orders destined for other countries require a freight forwarding arrangement and payment by wire transfer. Please contact our sales team for assistance with international shipping.',
      },
      {
        q: 'Do you offer same-day delivery?',
        a: 'Flat-rate, same-day courier shipping is available for aluminum and acrylic lecterns within the Greater Toronto Area (GTA). Wooden lecterns require crated freight transportation.',
      },
      {
        q: 'How are accessories shipped?',
        a: 'Individual accessory orders are shipped using Purolator parcel delivery.',
      },
      {
        q: 'How long does freight delivery take?',
        a: 'Depending on the delivery service selected, freight transit times typically range from 2–7 to 3–12 business days. Transit times are separate from manufacturing lead times. Please contact our team for an estimated delivery timeline for your specific order.',
      },
    ],
  },
  {
    group: 'Freight & Delivery Requirements',
    items: [
      {
        q: 'What qualifies as a loading dock?',
        a: 'A loading dock is a raised commercial platform that allows freight to be unloaded directly from a truck using a pallet jack. Standard freight delivery requires access for a 53-foot trailer unless an alternative truck service is selected.',
      },
      {
        q: 'What if my building does not have a loading dock?',
        a: 'Lift-gate delivery should be selected if your location does not have a suitable loading dock or unloading equipment. The carrier will lower the shipment to ground level, where your staff will be responsible for moving it inside the building unless Inside Delivery has also been requested.',
      },
      {
        q: 'Can my order be delivered inside the building?',
        a: "Yes. Inside Delivery is available when freight needs to be delivered beyond the designated receiving area. For deliveries to floors other than ground level, a suitable freight elevator must be available to accommodate the carrier's standard freight handling equipment. The elevator must be accessible to the carrier at no additional charge.",
      },
      {
        q: 'Can I schedule a delivery appointment?',
        a: 'Yes. Appointment service is available for locations that require a specific delivery date and time. This service is recommended when booking Inside Delivery, particularly for office buildings with security requirements or locations without staff available at the loading or receiving area.',
      },
      {
        q: 'What is limited access delivery?',
        a: 'Limited Access Delivery accommodates locations that may have restricted access or special delivery requirements, such as schools, churches, camps, farms and residential properties. Certain office buildings and suites may also require this service.',
      },
    ],
  },
  {
    group: 'Receiving Your Order',
    items: [
      {
        q: 'What happens if I miss my delivery?',
        a: 'Customers are responsible for ensuring someone is available to receive their freight shipment. Any additional costs resulting from an unsuccessful delivery, including storage, redelivery or return transportation, are the responsibility of the customer.',
      },
      {
        q: 'What if my lectern does not fit through the doorway?',
        a: 'Customers are responsible for confirming that doorways, hallways, elevators and other access routes can accommodate their shipment before delivery. Doorways generally require a minimum clearance of 36 inches, with additional space around corners and stairways. If the product cannot be received or moved through the intended access route, any associated freight, redelivery or storage charges are the responsibility of the customer.',
      },
      {
        q: 'What should I do if my shipment arrives damaged?',
        a: "Please inspect your shipment for visible signs of damage before signing the delivery receipt. Any suspected damage should be documented on the carrier's delivery receipt, and photographs of the affected packaging should be taken whenever possible. If damage is discovered during unpacking, retain all original packaging and contact Podium Pros within seven business days. Damage that occurs after delivery is the responsibility of the customer.",
      },
    ],
  },
];

export const ShippingPage: React.FC = () => {
  const [activeFreightId, setActiveFreightId] = useState<string>(FREIGHT_OPTIONS[0].id);
  const [openFaqKey, setOpenFaqKey] = useState<string | null>('General Shipping-0');

  const activeFreight =
    FREIGHT_OPTIONS.find((opt) => opt.id === activeFreightId) || FREIGHT_OPTIONS[0];

  return (
    <div>
      <SupportHero
        title="Shipping"
        subtitle="From our Canadian manufacturing facility to your presentation space, we offer a range of shipping and delivery options to accommodate your location and requirements."
        image="/images/support/oct-88.webp"
        imagePosition="object-center"
      />

      {/* 3 Shipping Option Overview Cards */}
      <section className="pp-inset py-[clamp(40px,4.8vw,84px)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SHIPPING_OVERVIEW_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-8"
              >
                <div className="w-12 h-12 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-semibold text-[#10112A]">{card.title}</h2>
                <p className="mt-3 text-base text-[#10112A]/80 leading-relaxed">{card.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Carefully packed for the journey */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(20px,2.2vw,36px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Carefully packed for the journey
          </h2>
          <p className="mt-2.5 text-pp-20 text-[#10112A]/75 leading-relaxed max-w-[48em]">
            Our packaging is selected to suit your product and shipping method, helping protect your
            lectern during transportation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PACKAGING_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#FDFDFE] overflow-hidden">
                <img
                  src={card.image}
                  alt={card.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-[#10112A]">{card.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Freight delivery options — Interactive Tabs */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(20px,2.2vw,34px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Freight delivery options
          </h2>
          <p className="mt-2.5 text-pp-20 text-[#10112A]/75 leading-relaxed max-w-[48em]">
            Selecting the appropriate freight service helps ensure your order arrives at a location
            equipped to receive it.
          </p>
        </div>

        <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-5 sm:p-8 lg:p-10">
          {/* Tab Strip */}
          <div
            role="tablist"
            aria-label="Freight delivery services"
            className="flex flex-wrap gap-2 pb-6 border-b border-[#D8E0EA]"
          >
            {FREIGHT_OPTIONS.map((opt) => {
              const isSelected = opt.id === activeFreight.id;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveFreightId(opt.id)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#136EB4] text-[#F8F9FA]'
                      : 'bg-[#F8F9FA] text-[#10112A]/80 border border-[#D8E0EA] hover:border-[#2490E3] hover:text-[#136EB4]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Active Freight Details */}
          <div
            role="tabpanel"
            className="pt-6 lg:pt-8 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 items-start"
          >
            <div>
              <h3 className="text-pp-30 font-semibold text-[#10112A]">{activeFreight.label}</h3>
              <p className="mt-4 text-base text-[#10112A]/80 leading-relaxed">
                {activeFreight.description}
              </p>
            </div>

            <div className="bg-[#F8F9FA] border border-[#D8E0EA] rounded-2xl divide-y divide-[#D8E0EA]">
              {activeFreight.specs.map((sp) => (
                <div key={sp.label} className="p-4 sm:p-5 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#136EB4]">{sp.label}</span>
                  <span className="text-sm sm:text-base font-medium text-[#10112A] tabular-nums">
                    {sp.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Before your order arrives — 4 Steps */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(20px,2.2vw,36px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Before your order arrives
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PREP_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7 flex flex-col"
            >
              <span className="text-sm font-bold text-[#136EB4] tabular-nums">{item.step}.</span>
              <h3 className="mt-3 text-lg font-semibold text-[#10112A] leading-snug">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm text-[#10112A]/80 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shipping FAQs — 3 Grouped Accordions */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(20px,2.2vw,36px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-8">
          {SHIPPING_FAQ_GROUPS.map((group) => (
            <div key={group.group}>
              <h3 className="text-xl font-semibold text-[#136EB4] mb-4">{group.group}</h3>
              <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius divide-y divide-[#D8E0EA] overflow-hidden">
                {group.items.map((item, idx) => {
                  const key = `${group.group}-${idx}`;
                  const isOpen = openFaqKey === key;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqKey(isOpen ? null : key)}
                        className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F8F9FA]/60 transition-colors cursor-pointer"
                      >
                        <span className="text-base sm:text-lg font-semibold text-[#10112A]">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#136EB4] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-6 pt-1 text-base text-[#10112A]/80 leading-relaxed max-w-4xl">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shipping CTA Band */}
      <section className="pp-inset pb-[clamp(24px,3vw,48px)]">
        <div className="bg-[#10112A] text-[#F8F9FA] pp-radius px-[clamp(28px,4vw,64px)] py-[clamp(36px,4.5vw,68px)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-pp-35 font-semibold leading-tight pp-balance">
              Need help planning delivery for your venue?
            </h2>
            <p className="mt-3 text-pp-18 text-[#F8F9FA]/80 leading-relaxed">
              Speak with our Barrie, Ontario logistics and sales specialists for freight quotes,
              custom crating, or international forwarding assistance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/contact-us/" className="pp-btn-primary">
              Let&apos;s Talk About Your Project
            </Link>
            <Link href="/products/" className="pp-btn-light">
              Explore Collections
            </Link>
          </div>
        </div>
      </section>

      <UspRow />
    </div>
  );
};

/* =====================================================================
   03. RETURNS PAGE (/returns/) — EXACT VERBATIM LEGAL TEXT
   ===================================================================== */
const RETURN_POLICY_SECTIONS = [
  { id: 'sec-1', num: '1', title: 'General Information' },
  { id: 'sec-2', num: '2', title: 'Warranty' },
  { id: 'sec-3', num: '3', title: 'Eligibility for Returns' },
  { id: 'sec-4', num: '4', title: 'Return Period' },
  { id: 'sec-5', num: '5', title: 'Return Process' },
  { id: 'sec-6', num: '6', title: 'Return Shipping' },
  { id: 'sec-7', num: '7', title: 'Inspection and Processing of Returns' },
  { id: 'sec-8', num: '8', title: 'Refunds' },
  { id: 'sec-9', num: '9', title: 'Exchanges' },
  { id: 'sec-10', num: '10', title: 'Non-Returnable Items' },
  { id: 'sec-11', num: '11', title: 'Damaged or Defective Products' },
  { id: 'sec-12', num: '12', title: 'Changes to Return Policy' },
  { id: 'sec-13', num: '13', title: 'Contact Information' },
];

export const ReturnsPage: React.FC = () => {
  return (
    <div>
      <SupportHero
        title="Returns"
        subtitle="Information about return eligibility, refunds, exchanges and how to return your Podium Pros purchase."
      />

      <section className="pp-inset py-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-10 lg:gap-14 items-start">
          {/* Desktop Section Index */}
          <aside className="hidden lg:block sticky top-[calc(var(--pp-header-h)+24px)] bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6">
            <h2 className="text-sm font-semibold text-[#10112A] mb-4">Return Policy Sections</h2>
            <nav aria-label="Return Policy sections" className="space-y-2">
              {RETURN_POLICY_SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="block text-sm text-[#10112A]/75 hover:text-[#136EB4] transition-colors leading-snug"
                >
                  <span className="tabular-nums font-semibold text-[#136EB4] mr-1.5">
                    {s.num}.
                  </span>
                  {s.title}
                </a>
              ))}
            </nav>
          </aside>

          {/* Exact Legal Return Policy Text */}
          <article className="bg-[#FDFDFE] border border-[#D8E0EA] pp-radius p-[clamp(24px,3.6vw,56px)] max-w-4xl">
            <h2 className="text-pp-35 font-semibold text-[#10112A] pb-6 border-b border-[#D8E0EA]">
              Return Policy
            </h2>

            <div className="mt-8 space-y-9 text-base text-[#10112A]/85 leading-relaxed">
              <div id="sec-1" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">1. General Information</h3>
                <p>
                  1.1. This Return Policy applies to all products (&ldquo;Products&rdquo;) purchased
                  from Podium Pros Inc. (&ldquo;Company&rdquo;).
                </p>
                <p>
                  1.2. By purchasing Products from the Company, the customer (&ldquo;Customer&rdquo;)
                  agrees to this Return Policy.
                </p>
              </div>

              <div id="sec-2" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">2. Warranty</h3>
                <p>
                  2.1. Podium Pros guarantees its products to be free of defects in materials and
                  workmanship for one (1) year. This warranty does not apply if the defect is due to
                  misuse or mishandling. (Please refer to &lsquo;
                  <Link
                    href="/care-instructions/"
                    className="font-semibold text-[#136EB4] hover:underline"
                  >
                    Care Instructions
                  </Link>
                  &rsquo; page for more information.)
                </p>
                <p>
                  2.2. Any manufacturer&apos;s defect may be returned for repair for a period of one
                  (1) year from the delivery date.
                </p>
                <p>
                  2.3. All the above terms are valid if the podium is used as directed. If the
                  podium is modified in any way, all the terms of this warranty are void.
                </p>
              </div>

              <div id="sec-3" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">3. Eligibility for Returns</h3>
                <p>
                  3.1. To be eligible for a return, the Product must be unused, in the same
                  condition that the Customer received it, and in its original packaging.
                </p>
                <p>3.2. The Customer must provide a receipt or proof of purchase.</p>
              </div>

              <div id="sec-4" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">4. Return Period</h3>
                <p>
                  4.1. The Customer has seven (7) days from the date of delivery to return the
                  Product for a refund or exchange.
                </p>
                <p>
                  4.2. If seven (7) days have passed since delivery, the Company cannot offer a
                  refund or exchange.
                </p>
                <p>
                  4.3. Due to the custom nature of our products, we strive to ensure the
                  Customer&apos;s satisfaction before the order ships. If an order must be returned,
                  a 20% restocking fee will be applied at the point of refund.
                </p>
              </div>

              <div id="sec-5" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">5. Return Process</h3>
                <p>
                  5.1. To initiate a return, the Customer must contact{' '}
                  <a
                    href="mailto:info@podiumpros.com"
                    className="font-semibold text-[#136EB4] hover:underline"
                  >
                    info@podiumpros.com
                  </a>{' '}
                  to obtain a Return Authorization (RA) number.
                </p>
                <p>
                  5.2. The Customer should send the Product to the following address: Podium Pros
                  Inc., 353 Saunders Rd Unit 10, Barrie, ON L4N 9A3, Canada
                </p>
                <p>
                  5.3. The RA number must be clearly marked on the outside of the return package.
                </p>
              </div>

              <div id="sec-6" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">6. Return Shipping</h3>
                <p>
                  6.1. The Customer is responsible for paying the shipping costs associated with
                  returning the Product.
                </p>
                <p>6.2. Shipping costs are non-refundable.</p>
                <p>
                  6.3. The Company recommends using a trackable shipping service or purchasing
                  shipping insurance for returns, as the Company is not responsible for lost or
                  damaged return shipments.
                </p>
              </div>

              <div id="sec-7" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">
                  7. Inspection and Processing of Returns
                </h3>
                <p>
                  7.1. Upon receipt of the returned Product, the Company will inspect it to ensure
                  it meets the return eligibility criteria.
                </p>
                <p>
                  7.2. If the return is approved, the Company will process the refund or exchange
                  within 30 business days.
                </p>
              </div>

              <div id="sec-8" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">8. Refunds</h3>
                <p>8.1. Refunds will be issued to the original method of payment.</p>
                <p>
                  8.2. The Customer will receive a notification email once the refund has been
                  processed.
                </p>
                <p>
                  8.3. It may take some time for the refund to appear on the Customer&apos;s
                  account, depending on the payment provider&apos;s policies.
                </p>
              </div>

              <div id="sec-9" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">9. Exchanges</h3>
                <p>
                  9.1. If the Customer wishes to exchange the Product for another item, they should
                  indicate this when requesting the RA number.
                </p>
                <p>9.2. Exchanges are subject to product availability.</p>
                <p>
                  9.3. If the Product requested for exchange is of a higher value, the Customer must
                  pay the difference. If it is of a lower value, the Company will issue a partial
                  refund.
                </p>
              </div>

              <div id="sec-10" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">10. Non-Returnable Items</h3>
                <p>10.1. Certain items are non-returnable, including but not limited to:</p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>Customized or personalized Products</li>
                  <li>Products that have been used or damaged by the Customer</li>
                  <li>Clearance or sale items</li>
                </ul>
              </div>

              <div id="sec-11" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">
                  11. Damaged or Defective Products
                </h3>
                <p>
                  11.1. If the Customer receives a damaged or defective Product, they should contact
                  the Company immediately at{' '}
                  <a
                    href="mailto:info@podiumpros.com"
                    className="font-semibold text-[#136EB4] hover:underline"
                  >
                    info@podiumpros.com
                  </a>
                </p>
                <p>
                  11.2. Damages resulting from improper handling during shipping are eligible for
                  claim within seven (7) business days of the Product&apos;s arrival to the
                  Customer&apos;s address.
                </p>
                <p>
                  11.3. Podium Pros Inc. must be contacted within 24 hours of the Product&apos;s
                  arrival with a detailed description of the issue along with photos of the
                  packaging and damage.
                </p>
                <p>
                  11.4. The Company will arrange for a replacement or refund, including covering the
                  return shipping costs for damaged or defective Products.
                </p>
              </div>

              <div id="sec-12" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">
                  12. Changes to Return Policy
                </h3>
                <p>
                  12.1. The Company reserves the right to modify this Return Policy at any time.
                </p>
                <p>
                  12.2. Any changes to the Return Policy will be effective for purchases made after
                  the date of the change.
                </p>
              </div>

              <div id="sec-13" className="scroll-mt-32 space-y-2.5">
                <h3 className="text-xl font-semibold text-[#10112A]">13. Contact Information</h3>
                <p>
                  13.1. For any questions or concerns regarding this Return Policy, please contact:{' '}
                  <a
                    href="mailto:info@podiumpros.com"
                    className="font-semibold text-[#136EB4] hover:underline"
                  >
                    info@podiumpros.com
                  </a>
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <SupportHelpBlock />
      <UspRow />
    </div>
  );
};

/* =====================================================================
   04. WARRANTY PAGE (/warranty/)
   ===================================================================== */
export const WarrantyPage: React.FC = () => {
  return (
    <div>
      <SupportHero
        title="Warranty"
        subtitle="We stand behind the quality of our products and the craftsmanship that goes into every podium and lectern we manufacture."
      />

      <section className="pp-inset py-[clamp(44px,5vw,88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold text-[#10112A] leading-snug">
                One-Year Manufacturer Warranty
              </h2>
              <p className="mt-4 text-base text-[#10112A]/80 leading-relaxed">
                Podium Pros provides a one-year warranty against material and workmanship defects,
                with repairs available for manufacturing defects during the first year following
                delivery.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-5">
                <FileText className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold text-[#10112A] leading-snug">
                Warranty Conditions
              </h2>
              <p className="mt-4 text-base text-[#10112A]/80 leading-relaxed">
                The warranty requires proper product use. Misuse and improper handling are excluded,
                and modifications invalidate coverage. Please refer to our{' '}
                <Link
                  href="/care-instructions/"
                  className="font-semibold text-[#136EB4] hover:underline"
                >
                  Care Instructions
                </Link>{' '}
                for product maintenance guidance.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#D8E0EA]">
              <Link
                href="/care-instructions/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] hover:underline"
              >
                Read Care Instructions
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-[#136EB4] flex items-center justify-center mb-5">
                <Mail className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold text-[#10112A] leading-snug">
                Warranty Assistance
              </h2>
              <p className="mt-4 text-base text-[#10112A]/80 leading-relaxed">
                For assistance with a potential warranty claim, contact our team at{' '}
                <a
                  href="mailto:info@podiumpros.com"
                  className="font-semibold text-[#136EB4] hover:underline"
                >
                  info@podiumpros.com
                </a>
                . For information about refunds, exchanges or damaged shipments, please refer to our{' '}
                <Link href="/returns/" className="font-semibold text-[#136EB4] hover:underline">
                  Return Policy
                </Link>
                .
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#D8E0EA]">
              <Link
                href="/returns/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] hover:underline"
              >
                View Return Policy
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SupportHelpBlock />
      <UspRow />
    </div>
  );
};

/* =====================================================================
   05. INSTALLATION GUIDES PAGE (/installation-guides/)
   ===================================================================== */
interface InstallationGuideItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  pdfFilename: string;
  pdfHref: string;
}

const FEATURED_GUIDE: InstallationGuideItem = {
  id: 'front-panel',
  title: 'Front Panel Replacement Guide: VH1 | VH3 | H2 | H2W',
  description:
    'Learn how to remove the lectern top and replace the front panel. These instructions apply to the listed models with or without LED uplighting.',
  image: '/images/support/featured-guide.webp',
  imageAlt: 'Podium Pros Front Panel Replacement Guide preview pages',
  pdfFilename: 'Podium-Pros-Front-Panel-Replacement-Guide-Redesigned.pdf',
  pdfHref: '/guides/Podium-Pros-Front-Panel-Replacement-Guide-Redesigned.pdf',
};

const MORE_GUIDES: InstallationGuideItem[] = [
  {
    id: 'laptop-arm',
    title: 'Laptop Arm Installation',
    description:
      'Step-by-step instructions for installing a laptop swivel shelf on your aluminum lectern.',
    image: '/images/support/guide-laptop-arm.webp',
    imageAlt: 'Podium Pros Laptop Arm Installation Guide page preview',
    pdfFilename: 'Podium-Pros-Laptop-Installation-Guide-Redesigned.pdf',
    pdfHref: '/guides/Podium-Pros-Laptop-Installation-Guide-Redesigned.pdf',
  },
  {
    id: 'sign-holder',
    title: 'Slide-On Sign Holder Installation',
    description:
      'Learn how to properly set up your slide-on sign holder for personalized lectern branding.',
    image: '/images/support/guide-sign-holder.webp',
    imageAlt: 'Podium Pros Slide-On Sign Holder Installation Guide page preview',
    pdfFilename: 'Podium-Pros-Slide-on-Sign-Holder-Redesigned.pdf',
    pdfHref: '/guides/Podium-Pros-Slide-on-Sign-Holder-Redesigned.pdf',
  },
  {
    id: 'shock-mount',
    title: 'Audio-Technica Shock Mount Replacement',
    description:
      "Follow these instructions to replace a faulty microphone shock mount on your lectern's speaking surface.",
    image: '/images/support/guide-shock-mount.webp',
    imageAlt: 'Podium Pros Audio-Technica Shock Mount Solder Instructions page preview',
    pdfFilename: 'Podium-Pros-Shock-Mount-Solder-Instructions-Redesigned.pdf',
    pdfHref: '/guides/Podium-Pros-Shock-Mount-Solder-Instructions-Redesigned.pdf',
  },
];

export const InstallationGuidesPage: React.FC = () => {
  const { showToast } = useApp();
  const [previewGuide, setPreviewGuide] = useState<InstallationGuideItem | null>(null);

  return (
    <div>
      <SupportHero
        title="Installation Guides"
        subtitle="Find helpful step-by-step instructions for installing accessories, replacing components and maintaining the functionality of your Podium Pros lectern."
      />

      {/* Featured Guide */}
      <section className="pp-inset py-[clamp(44px,5vw,84px)]">
        <div className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius overflow-hidden grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] items-stretch">
          <div className="bg-[#FDFDFE] min-h-[280px] lg:min-h-[400px] overflow-hidden flex items-center justify-center p-4 sm:p-6">
            <img
              src={FEATURED_GUIDE.image}
              alt={FEATURED_GUIDE.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full max-h-[400px] object-contain"
            />
          </div>
          <div className="p-[clamp(24px,3.6vw,52px)] flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#136EB4]">Featured Guide</p>
            <h2 className="mt-2 text-pp-35 font-semibold text-[#10112A] leading-tight pp-balance">
              {FEATURED_GUIDE.title}
            </h2>
            <p className="mt-4 text-pp-18 text-[#10112A]/80 leading-relaxed">
              {FEATURED_GUIDE.description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={FEATURED_GUIDE.pdfHref}
                download={FEATURED_GUIDE.pdfFilename}
                onClick={() => showToast(`Downloading ${FEATURED_GUIDE.pdfFilename}`)}
                className="pp-btn-primary"
              >
                <Download className="w-4 h-4 shrink-0" />
                Download Guide
              </a>
              <button
                type="button"
                onClick={() => setPreviewGuide(FEATURED_GUIDE)}
                className="pp-btn-outline cursor-pointer"
              >
                <Eye className="w-4 h-4 shrink-0" />
                Preview PDF
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Explore more installation guides */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(20px,2.2vw,36px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Explore more installation guides
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MORE_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#FDFDFE] overflow-hidden p-3 flex items-center justify-center border-b border-[#D8E0EA]">
                <img
                  src={guide.image}
                  alt={guide.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-[#10112A] leading-snug">
                    {guide.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#10112A]/80 leading-relaxed">
                    {guide.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#D8E0EA] flex flex-wrap items-center gap-3">
                  <a
                    href={guide.pdfHref}
                    download={guide.pdfFilename}
                    onClick={() => showToast(`Downloading ${guide.pdfFilename}`)}
                    className="pp-btn-primary text-sm"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    Download Guide
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewGuide(guide)}
                    className="text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] hover:underline cursor-pointer px-2 py-2"
                  >
                    Preview PDF
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Embedded PDF Quick-Preview Modal */}
      {previewGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
          className="fixed inset-0 z-50 bg-[#10112A]/70 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setPreviewGuide(null)}
        >
          <div
            className="bg-[#F8F9FA] border border-[#D8E0EA] pp-radius max-w-4xl w-full h-[88vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#D8E0EA] flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#136EB4]">Installation Guide PDF</p>
                <h3
                  id="guide-modal-title"
                  className="text-lg sm:text-xl font-semibold text-[#10112A] truncate"
                >
                  {previewGuide.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewGuide.pdfHref}
                  download={previewGuide.pdfFilename}
                  onClick={() => showToast(`Downloading ${previewGuide.pdfFilename}`)}
                  className="pp-btn-primary text-sm"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewGuide(null)}
                  aria-label="Close guide preview"
                  className="w-10 h-10 rounded-full border border-[#D8E0EA] flex items-center justify-center text-[#10112A]/70 hover:text-[#10112A] hover:border-[#2490E3] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-[#EEF2F6]">
              <iframe
                title={previewGuide.title}
                src={previewGuide.pdfHref}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      <SupportHelpBlock />
      <UspRow />
    </div>
  );
};

/* =====================================================================
   06. CARE INSTRUCTIONS PAGE (/care-instructions/)
   ===================================================================== */
const MATERIAL_CARE_CARDS = [
  {
    title: 'Acrylic Lecterns',
    intro: 'Maintain the clarity and appearance of your acrylic lectern with proper cleaning.',
    recommended: 'Clean weekly using a soft, lint-free cotton cloth with diluted mild soap.',
    avoid:
      'Commercial cleaners, Windex and ammonia-based products can damage acrylic. Such damage is excluded from warranty coverage.',
    iconSrc: '/images/support/icon-acrylic-sparkles-white.png',
  },
  {
    title: 'Wood Lecterns',
    intro:
      'Preserve the natural beauty and craftsmanship of your lectern with gentle, regular cleaning.',
    recommended:
      'Dust weekly with a slightly moistened, lint-free cotton cloth, following the grain without wetting the wood.',
    avoid: 'Commercial cleaning products may gradually harm the wood finish.',
    iconSrc: '/images/support/icon-wood-layers-white.png',
  },
];

const GENERAL_CARE_GUIDELINES = [
  {
    title: 'Humidity & Temperature',
    text: 'Maintain consistent humidity around wooden lecterns. Abrupt environmental changes may cause warping or cracking. Avoid heaters, fireplaces and direct airflow from vents. Be especially mindful of dry winter conditions.',
    iconSrc: '/images/support/icon-humidity-temperature.png',
  },
  {
    title: 'Direct Sunlight',
    text: 'Position your lectern away from direct sunlight to prevent fading, uneven discolouration and deterioration of the finish.',
    iconSrc: '/images/support/icon-direct-sunlight.png',
  },
  {
    title: 'Surface Protection',
    text: 'Protect surfaces from heat, chemicals and sharp objects. Remove spills promptly and clean away fingerprints, perspiration and oils regularly.',
    iconSrc: '/images/support/icon-surface-protection.png',
  },
  {
    title: 'Proper Lifting & Handling',
    text: 'When moving your lectern, have another person assist you and support it underneath the base. Lifting by decorative trim may damage the body.',
    iconSrc: '/images/support/icon-lifting-hand.webp',
  },
];

export const CareInstructionsPage: React.FC = () => {
  return (
    <div>
      <SupportHero
        title="Care Instructions"
        subtitle="Keep your podium looking and performing its best with proper care and maintenance."
      />

      {/* Cleaning Your Lectern */}
      <section className="pp-inset py-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(22px,2.4vw,38px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Cleaning Your Lectern
          </h2>
          <p className="mt-2.5 text-pp-20 text-[#10112A]/75 leading-relaxed max-w-[48em]">
            Follow our recommended cleaning and care instructions to help preserve its appearance,
            finish and functionality for years to come.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {MATERIAL_CARE_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-7 sm:p-9 flex flex-col justify-between space-y-6"
            >
              <div>
                <div className="w-14 h-14 rounded-xl bg-[#136EB4] flex items-center justify-center mb-5 p-3">
                  <img
                    src={card.iconSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="text-2xl font-semibold text-[#10112A]">{card.title}</h3>
                <p className="mt-2.5 text-base text-[#10112A]/75 leading-relaxed">{card.intro}</p>
              </div>

              <div className="space-y-4">
                <div className="bg-[#F8F9FA] border border-[#D8E0EA] rounded-xl p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#136EB4] mb-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Recommended Care</span>
                  </div>
                  <p className="text-sm sm:text-base text-[#10112A]/85 leading-relaxed">
                    {card.recommended}
                  </p>
                </div>

                <div className="bg-[#F8F9FA] border border-[#D8E0EA] rounded-xl p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#B45309] mb-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>What to Avoid</span>
                  </div>
                  <p className="text-sm sm:text-base text-[#10112A]/85 leading-relaxed">
                    {card.avoid}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Simple Care. Lasting Quality. */}
      <section className="pp-inset pb-[clamp(36px,4.2vw,72px)]">
        <div className="mb-[clamp(22px,2.4vw,38px)]">
          <h2 className="text-pp-40 font-semibold text-[#10112A] leading-[1.18]">
            Simple Care. Lasting Quality.
          </h2>
          <p className="mt-2.5 text-pp-20 text-[#10112A]/75 leading-relaxed max-w-[48em]">
            Proper placement, environmental conditions and careful handling can help protect your
            lectern from unnecessary wear and damage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {GENERAL_CARE_GUIDELINES.map((item) => (
            <div
              key={item.title}
              className="bg-[#EEF2F6] border border-[#D8E0EA] pp-radius p-6 sm:p-7"
            >
              <div className="w-12 h-12 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] flex items-center justify-center mb-5 p-2.5">
                <img
                  src={item.iconSrc}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-contain"
                />
              </div>
              <h3 className="text-lg font-semibold text-[#10112A] leading-snug">{item.title}</h3>
              <p className="mt-3 text-sm sm:text-base text-[#10112A]/80 leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Protect Your Investment */}
      <section className="pp-inset pb-[clamp(32px,4vw,56px)]">
        <div className="bg-[#10112A] text-[#F8F9FA] pp-radius px-[clamp(28px,4vw,64px)] py-[clamp(36px,4.5vw,64px)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-pp-35 font-semibold leading-tight pp-balance">
              Protect Your Investment
            </h2>
            <p className="mt-3 text-pp-18 text-[#F8F9FA]/85 leading-relaxed">
              Proper care and maintenance are important to preserving your lectern and its finish.
              Learn more about our manufacturer&apos;s warranty and coverage.
            </p>
          </div>
          <div className="shrink-0">
            <Link href="/warranty/" className="pp-btn-primary">
              View Warranty
            </Link>
          </div>
        </div>
      </section>

      <SupportHelpBlock />
      <UspRow />
    </div>
  );
};
