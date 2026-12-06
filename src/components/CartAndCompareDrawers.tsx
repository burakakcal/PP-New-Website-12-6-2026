import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, Scale, Trash2, X } from 'lucide-react';
import { convertPrice, formatMoney } from '../lib/catalog';
import { useApp } from '../lib/store';
import { Link } from './Link';

export const CartAndCompareDrawers: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartSubtotalCad,
    currency,
    toggleCurrency,
    compareList,
    compareOpen,
    setCompareOpen,
    toggleCompare,
    clearCompare,
    navigate,
    addSavedQuote,
    toast,
  } = useApp();

  const [quoteSubmitted, setQuoteSubmitted] = useState<string | null>(null);

  const subtotal = convertPrice(cartSubtotalCad, currency);

  const handleRequestQuote = () => {
    if (cart.length === 0) return;
    const q = addSavedQuote({
      modelName: cart.map((i) => `${i.quantity}× ${i.name}`).join(', '),
      finish: cart[0].finish || 'Standard Factory Finish',
      accessories: cart.length > 1 ? [`+${cart.length - 1} additional items`] : ['Standard Wiring'],
      estimatedCad: cartSubtotalCad,
    });
    setQuoteSubmitted(q.id);
    clearCart();
  };

  return (
    <>
      {/* Global Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[calc(var(--pp-header-h)+14px)] right-5 z-[90] px-4 py-3 rounded-xl bg-[#10112A] text-[#F8F9FA] text-sm font-medium shadow-xl border border-[#2490E3]/40"
        >
          {toast}
        </div>
      )}

      {/* Floating Compare Bar when >= 1 item selected */}
      {compareList.length > 0 && !compareOpen && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-[#10112A] text-[#F8F9FA] rounded-full px-5 py-2.5 shadow-2xl border border-[#2490E3]/40 flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Scale className="w-4 h-4 text-[#2490E3]" />
            <span className="tabular-nums">Compare ({compareList.length}/4)</span>
          </div>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="px-4 py-1.5 rounded-full bg-[#136EB4] hover:bg-[#2490E3] text-xs font-semibold cursor-pointer transition-colors"
          >
            Compare Side-by-Side
          </button>
          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear compare list"
            className="text-xs text-[#F8F9FA]/70 hover:text-[#F8F9FA] cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Compare Modal */}
      {compareOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            onClick={() => setCompareOpen(false)}
            className="absolute inset-0 bg-[#10112A]/60 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Compare Podiums"
            className="relative w-full max-w-5xl max-h-[88vh] overflow-auto bg-[#F8F9FA] rounded-[var(--pp-radius)] border border-[#D8E0EA] shadow-2xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#D8E0EA]">
              <div>
                <h2 className="text-2xl font-semibold text-[#10112A]">Compare Podiums</h2>
                <p className="text-sm text-[#10112A]/70 mt-0.5">
                  Side-by-side specifications in {currency}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Close compare modal"
                className="w-10 h-10 rounded-full bg-[#EEF2F6] flex items-center justify-center hover:bg-[#D8E0EA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {compareList.length === 0 ? (
              <p className="py-12 text-center text-[#10112A]/70">
                Select up to 4 podiums from any collection to compare specifications side-by-side.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[#D8E0EA]">
                      <th className="py-3 pr-4 text-xs font-semibold text-[#10112A]/60 w-40">
                        Model
                      </th>
                      {compareList.map((p) => (
                        <th key={p.sku} className="py-3 px-4 align-top">
                          <div className="bg-[#EEF2F6] rounded-xl p-4 flex flex-col items-center relative">
                            <button
                              type="button"
                              onClick={() => toggleCompare(p)}
                              aria-label={`Remove ${p.name}`}
                              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#F8F9FA] text-[#10112A]/70 hover:text-red-600 flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                            <div className="h-32 flex items-center justify-center mb-3">
                              {p.image ? (
                                <img
                                  src={p.image.url}
                                  alt={p.name}
                                  className="max-h-full w-auto object-contain"
                                />
                              ) : (
                                <span className="text-xs text-[#10112A]/50">Photo coming soon</span>
                              )}
                            </div>
                            <Link
                              href={p.href}
                              onNavigate={() => setCompareOpen(false)}
                              className="text-sm font-semibold text-[#136EB4] hover:underline text-center"
                            >
                              {p.name}
                            </Link>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8E0EA] text-sm">
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-[#10112A]/70">Starting Price</td>
                      {compareList.map((p) => (
                        <td key={p.sku} className="py-3.5 px-4 font-semibold tabular-nums">
                          {p.priceCad != null
                            ? formatMoney(convertPrice(p.priceCad, currency), currency)
                            : 'Contact for Quote'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-[#10112A]/70">SKU</td>
                      {compareList.map((p) => (
                        <td key={p.sku} className="py-3.5 px-4 font-mono text-xs text-[#10112A]/80">
                          {p.sku}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-[#10112A]/70">Collection</td>
                      {compareList.map((p) => (
                        <td key={p.sku} className="py-3.5 px-4">
                          {p.tag}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-[#10112A]/70">Digital Display</td>
                      {compareList.map((p) => (
                        <td key={p.sku} className="py-3.5 px-4">
                          {p.digital ? 'Integrated Commercial Display' : 'Optional Custom Signage'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-[#10112A]/70">Accessibility</td>
                      {compareList.map((p) => (
                        <td key={p.sku} className="py-3.5 px-4">
                          {p.accessible ? 'Motorized 27″–40″ Height' : 'Standard Ergonomic Height'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-[#10112A]/70">Highlights</td>
                      {compareList.map((p) => (
                        <td key={p.sku} className="py-3.5 px-4 text-xs text-[#10112A]/80 leading-relaxed">
                          {p.highlights.join(' · ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 pr-4" />
                      {compareList.map((p) => (
                        <td key={p.sku} className="py-4 px-4">
                          <button
                            type="button"
                            onClick={() => {
                              setCompareOpen(false);
                              navigate(`/configure/?model=${encodeURIComponent(p.sku)}`);
                            }}
                            className="pp-btn-primary text-xs px-4 py-2 cursor-pointer"
                          >
                            Customize
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-Over Cart & Quote Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-[80]">
          <div
            onClick={() => {
              setCartOpen(false);
              setQuoteSubmitted(null);
            }}
            className="absolute inset-0 bg-[#10112A]/55 backdrop-blur-[2px]"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Your Cart and Quote"
            className="absolute top-0 right-0 bottom-0 w-full max-w-[440px] bg-[#F8F9FA] text-[#10112A] shadow-2xl flex flex-col"
          >
            <div className="px-6 py-5 bg-[#EEF2F6] border-b border-[#D8E0EA] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Your Cart &amp; Quote</h2>
                <button
                  type="button"
                  onClick={toggleCurrency}
                  className="text-xs font-semibold text-[#136EB4] hover:underline mt-0.5 cursor-pointer"
                >
                  Showing {currency} pricing · Switch to {currency === 'CAD' ? 'USD' : 'CAD'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  setQuoteSubmitted(null);
                }}
                aria-label="Close cart"
                className="w-9 h-9 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {quoteSubmitted ? (
                <div className="py-8 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#136EB4] mx-auto" />
                  <h3 className="text-xl font-semibold text-[#10112A]">
                    Proposal #{quoteSubmitted} Created
                  </h3>
                  <p className="text-sm text-[#10112A]/75 leading-relaxed">
                    Our Barrie, Ontario team has received your configuration. Production never
                    starts until you review and approve our written proof and mockup.
                  </p>
                  <div className="pt-2 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        setQuoteSubmitted(null);
                        navigate('/login/');
                      }}
                      className="pp-btn-primary w-full cursor-pointer"
                    >
                      View in Account &amp; Quotes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        setQuoteSubmitted(null);
                      }}
                      className="pp-btn-outline w-full cursor-pointer"
                    >
                      Continue Exploring
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <p className="text-base font-medium text-[#10112A]/75">
                    Your cart is currently empty.
                  </p>
                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/products/');
                      }}
                      className="pp-btn-primary w-full cursor-pointer"
                    >
                      Explore Podium Collections
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/configure/');
                      }}
                      className="pp-btn-outline w-full cursor-pointer"
                    >
                      Design Your Own Podium
                    </button>
                  </div>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => (
                    <li
                      key={item.key}
                      className="flex gap-4 p-4 rounded-xl bg-[#EEF2F6] border border-[#D8E0EA]/60"
                    >
                      <div className="w-20 h-20 rounded-lg bg-[#FDFDFE] flex items-center justify-center p-2 shrink-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="max-h-full w-auto object-contain"
                          />
                        ) : (
                          <span className="text-[10px] text-[#10112A]/50 text-center">Podium</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={item.href}
                            onNavigate={() => setCartOpen(false)}
                            className="text-sm font-semibold text-[#136EB4] hover:underline leading-snug"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#10112A]/45 hover:text-red-600 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {item.finish && (
                          <p className="text-xs text-[#10112A]/70 mt-0.5 truncate">{item.finish}</p>
                        )}
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#D8E0EA] bg-[#F8F9FA]">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center hover:text-[#136EB4] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center hover:text-[#136EB4] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold tabular-nums">
                            {formatMoney(convertPrice(item.priceCad * item.quantity, currency), currency)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && !quoteSubmitted && (
              <div className="px-6 py-5 bg-[#EEF2F6] border-t border-[#D8E0EA] space-y-3">
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Estimated Subtotal</span>
                  <span className="tabular-nums text-[#136EB4]">{formatMoney(subtotal, currency)}</span>
                </div>
                <p className="text-xs text-[#10112A]/70 leading-relaxed">
                  Ships fully assembled from Barrie, ON. Production never starts without your written
                  approval of our mockup.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleRequestQuote}
                    className="pp-btn-primary w-full cursor-pointer"
                  >
                    Submit for Quote &amp; Proof
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/cart/');
                    }}
                    className="pp-btn-outline w-full cursor-pointer"
                  >
                    View Full Cart &amp; Shipping
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
};
