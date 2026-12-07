import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  Send,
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
import { FAQGrid, PageHero, TrustedGrid, UspRow } from '../components/Sections';

/* ================= CONTACT PAGE (/contact-us/) ================= */
export const ContactPage: React.FC = () => {
  const { showToast } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    org: '',
    topic: 'Custom Podium Quote',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast('Message sent to our Barrie, ON team');
  };

  return (
    <div style={{ paddingTop: 'var(--pp-header-h)' }}>
      <section className="bg-[#10112A] text-[#F8F9FA] pp-inset py-[clamp(44px,5vw,84px)]">
        <p className="text-sm font-semibold text-[#2490E3] mb-2">Sales &amp; Custom Engineering</p>
        <h1 className="text-pp-hero-57 font-semibold leading-tight max-w-2xl pp-balance">
          Talk To Our Podium Specialists
        </h1>
        <p className="mt-3 text-pp-20 text-[#F8F9FA]/85 max-w-2xl">
          Whether you need custom branding proofs, CAD drawings, AV integration advice, or volume
          pricing in CAD or USD, our Canadian team responds quickly.
        </p>
      </section>

      <section className="pp-inset py-[clamp(40px,4.8vw,84px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-14 items-start">
          {/* Form */}
          <div className="bg-[#EEF2F6] pp-radius p-[clamp(24px,3vw,48px)] border border-[#D8E0EA]">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#136EB4] mx-auto" />
                <h2 className="text-2xl font-semibold text-[#10112A]">
                  Thank you, {form.name || 'partner'}!
                </h2>
                <p className="text-base text-[#10112A]/80 max-w-md mx-auto leading-relaxed">
                  Our sales and customer service team in Barrie, Ontario has received your inquiry
                  and will respond within one business day.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <Link href="/configure/" className="pp-btn-primary">
                    Try the Configurator
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="pp-btn-outline cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-2xl font-semibold text-[#10112A] mb-2">
                  Send Us Your Project Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#10112A] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#10112A] mb-1.5">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#10112A] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#10112A] mb-1.5">
                      Organization / Venue
                    </label>
                    <input
                      type="text"
                      value={form.org}
                      onChange={(e) => setForm({ ...form, org: e.target.value })}
                      className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#10112A] mb-1.5">
                    How can we help?
                  </label>
                  <select
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                  >
                    <option>Custom Podium Quote</option>
                    <option>AV &amp; Digital Integration</option>
                    <option>Wheelchair Accessible Lecterns</option>
                    <option>Distributor / Dealer Inquiry</option>
                    <option>Order Support &amp; Warranty</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#10112A] mb-1.5">
                    Project Details *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your event space, timeline, finishes, or AV requirements..."
                    className="w-full p-4 rounded-xl bg-[#F8F9FA] border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
                  />
                </div>
                <button type="submit" className="pp-btn-primary cursor-pointer">
                  Submit Inquiry
                </button>
              </form>
            )}
          </div>

          {/* Direct Contact Info */}
          <div className="space-y-6">
            <div className="bg-[#EEF2F6] pp-radius p-6 sm:p-8 space-y-5">
              <h2 className="text-xl font-semibold text-[#10112A]">Canadian Headquarters</h2>
              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#136EB4] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#10112A]/65">
                    {GLOBAL_CONTENT.footer.phone.label}
                  </p>
                  <a
                    href={GLOBAL_CONTENT.footer.phone.href}
                    className="text-xl font-bold text-[#136EB4] hover:underline tabular-nums"
                  >
                    {GLOBAL_CONTENT.footer.phone.number}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#136EB4] mt-0.5 shrink-0" />
                <div className="text-sm text-[#10112A]/85 leading-relaxed">
                  {GLOBAL_CONTENT.footer.address.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#136EB4] mt-0.5 shrink-0" />
                <div className="text-sm text-[#10112A]/85">
                  <p className="font-semibold text-[#10112A]">{GLOBAL_CONTENT.footer.hours.label}</p>
                  <p>{GLOBAL_CONTENT.footer.hours.text}</p>
                </div>
              </div>
            </div>

            <div className="pp-radius overflow-hidden aspect-[16/10] bg-[#EEF2F6]">
              <img
                src="/images/finder/ask-an-expert.webp"
                alt="Podium Pros team"
                className="w-full h-full object-cover"
              />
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
              <div key={`${p.src}-${idx}`} className="aspect-square pp-radius overflow-hidden bg-[#EEF2F6]">
                <img
                  src={p.src}
                  alt={p.alt}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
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
        buttonHref={clean === 'signage' ? '/configure/?step=logo' : '/configure/'}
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
