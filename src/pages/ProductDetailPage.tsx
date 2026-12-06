import React, { useState } from 'react';
import { Check, ChevronRight, Scale, ShieldCheck, Sliders, Truck } from 'lucide-react';
import {
  ACCESSORIES,
  PRODUCTS,
  WOOD_FINISHES,
  findAccessoryBySlug,
  findProductBySlug,
  formatProductPrice,
  getProductsByCollection,
} from '../lib/catalog';
import { useApp } from '../lib/store';
import { Link } from '../components/Link';
import { ProductCard, productToCard } from '../components/ProductGrid';
import { UspRow } from '../components/Sections';

export const ProductDetailPage: React.FC<{ slug: string; isAccessory?: boolean }> = ({
  slug,
  isAccessory = false,
}) => {
  const { currency, addToCart, toggleCompare, compareList, navigate } = useApp();
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState('Matte Black Anodized');
  const [includeWiring, setIncludeWiring] = useState(true);

  if (isAccessory) {
    const acc = findAccessoryBySlug(slug) || ACCESSORIES[0];
    return (
      <div style={{ paddingTop: 'var(--pp-header-h)' }}>
        <div className="pp-inset pt-8 pb-4 text-sm text-[#10112A]/65 flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-[#136EB4]">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/accessories/" className="hover:text-[#136EB4]">Accessories</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-[#10112A] font-medium">{acc.name}</span>
        </div>

        <section className="pp-inset py-8 pb-[clamp(48px,5vw,88px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
            <div className="bg-[#FDFDFE] border border-[#D8E0EA] pp-radius p-8 sm:p-12 min-h-[380px] flex items-center justify-center">
              {acc.image ? (
                <img
                  src={acc.image.url}
                  alt={acc.name}
                  className="max-h-[380px] w-auto object-contain"
                />
              ) : (
                <span className="text-sm text-[#10112A]/50">Photo coming soon</span>
              )}
            </div>

            <div className="space-y-5">
              <p className="text-sm font-semibold text-[#136EB4]">{acc.tag}</p>
              <h1 className="text-pp-40 font-semibold text-[#10112A] leading-tight">
                {acc.name}
              </h1>
              <p className="text-2xl font-bold text-[#136EB4] tabular-nums">
                {formatProductPrice(acc.priceCad, currency, false)}
              </p>
              <p className="text-base text-[#10112A]/80 leading-relaxed">
                Professional-grade {acc.category.toLowerCase()} engineered for seamless integration
                with Podium Pros aluminum, wood, acrylic, digital, and accessible lecterns. Factory
                pre-wired when ordered alongside a podium.
              </p>

              <div className="pt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      key: `acc-${acc.id}`,
                      id: acc.id,
                      name: acc.name,
                      tag: acc.tag,
                      href: `/accessory/${acc.slug}/`,
                      image: acc.image?.url || null,
                      priceCad: acc.priceCad ?? 250,
                    })
                  }
                  className="pp-btn-primary cursor-pointer"
                >
                  Add to Cart / Quote
                </button>
                <Link href="/accessories/" className="pp-btn-outline">
                  Back to Accessories
                </Link>
              </div>
            </div>
          </div>
        </section>
        <UspRow />
      </div>
    );
  }

  const product = findProductBySlug(slug) || PRODUCTS[0];
  const gallery =
    product.gallery.length > 0
      ? product.gallery
      : product.image
        ? [product.image]
        : [];
  const isCompared = compareList.some((p) => p.sku === product.sku);

  const finishOptions =
    product.material === 'wood'
      ? WOOD_FINISHES.slice(0, 6).map((w) => `${w.name}${w.code ? ` (${w.code})` : ''}`)
      : product.material === 'acrylic'
        ? ['1/2" Clear Polished Acrylic', 'Frosted Architectural Acrylic', 'Smoked Slate Acrylic']
        : ['Matte Black Anodized', 'Brushed Silver Anodized', 'Champagne Metallic', 'Custom Powder Coat'];

  const related = getProductsByCollection(product.material || 'aluminum')
    .filter((p) => p.sku !== product.sku)
    .slice(0, 3);

  const totalCad = (product.priceCad ?? 2195) + (includeWiring ? 145 : 0);

  return (
    <div style={{ paddingTop: 'var(--pp-header-h)' }}>
      {/* Breadcrumb */}
      <div className="pp-inset pt-7 pb-3 text-sm text-[#10112A]/65 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#136EB4]">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/${product.material || 'products'}/`} className="hover:text-[#136EB4]">
          {product.tag}
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-[#10112A] font-medium">{product.name}</span>
      </div>

      {/* Main Contiguous Purchase Module */}
      <section className="pp-inset py-6 pb-[clamp(48px,5vw,88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-start">
          {/* Left: Sticky Gallery */}
          <div className="lg:sticky lg:top-[calc(var(--pp-header-h)+24px)] space-y-4">
            <div className="bg-[#FDFDFE] border border-[#D8E0EA] pp-radius p-8 sm:p-12 min-h-[380px] sm:min-h-[480px] flex items-center justify-center">
              {gallery[activeImgIdx] ? (
                <img
                  src={gallery[activeImgIdx].url}
                  alt={gallery[activeImgIdx].altText || product.name}
                  className="max-h-[400px] w-auto object-contain"
                />
              ) : (
                <div className="text-center py-12">
                  <p className="text-base font-semibold text-[#136EB4]">{product.name}</p>
                  <p className="text-xs text-[#10112A]/55 mt-1">Photo coming soon</p>
                </div>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3">
                {gallery.map((g, idx) => (
                  <button
                    key={g.url}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`w-20 h-20 rounded-xl bg-[#FDFDFE] p-2 border cursor-pointer transition-all ${
                      idx === activeImgIdx
                        ? 'border-[#136EB4] ring-2 ring-[#2490E3]'
                        : 'border-[#D8E0EA] hover:border-[#136EB4]'
                    }`}
                  >
                    <img
                      src={g.url}
                      alt={g.altText || product.name}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Stable Contiguous Purchase Module */}
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold text-[#136EB4]">
                {product.tag} · <span className="font-mono text-xs text-[#10112A]/65">{product.sku}</span>
              </p>
              <h1 className="mt-1.5 text-pp-40 font-semibold text-[#10112A] leading-tight">
                {product.name}
              </h1>
              <p className="mt-3 text-2xl sm:text-3xl font-bold text-[#136EB4] tabular-nums">
                {formatProductPrice(totalCad, currency, true)}
              </p>
            </div>

            <p className="text-base text-[#10112A]/85 leading-relaxed">{product.summary}</p>

            {/* Highlights */}
            <ul className="space-y-2 text-sm text-[#10112A]">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#136EB4] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            {/* Finish Selector */}
            <div className="pt-2">
              <p className="text-sm font-semibold text-[#10112A] mb-2.5">
                Select Finish: <span className="text-[#136EB4]">{selectedFinish}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {finishOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedFinish(opt)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      selectedFinish === opt
                        ? 'bg-[#136EB4] text-[#F8F9FA]'
                        : 'bg-[#EEF2F6] text-[#10112A] border border-[#D8E0EA] hover:border-[#2490E3]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Factory AV Pre-wiring Toggle */}
            <label className="flex items-start gap-3 p-4 rounded-xl bg-[#EEF2F6] border border-[#D8E0EA] cursor-pointer">
              <input
                type="checkbox"
                checked={includeWiring}
                onChange={(e) => setIncludeWiring(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#136EB4]"
              />
              <div className="text-sm">
                <p className="font-semibold text-[#10112A]">
                  Include Factory XLR Shock Mount &amp; Cable Grommet Pre-Wiring
                </p>
                <p className="text-xs text-[#10112A]/70 mt-0.5">
                  Arrives stage-ready out of the box with clean internal cable management.
                </p>
              </div>
            </label>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  addToCart({
                    key: `${product.sku}-${selectedFinish}-${includeWiring}`,
                    id: product.id,
                    sku: product.sku,
                    name: product.name,
                    tag: product.tag,
                    href: product.href,
                    image: product.image?.url || null,
                    priceCad: totalCad,
                    finish: `${selectedFinish}${includeWiring ? ' · Factory Pre-Wired' : ''}`,
                  })
                }
                className="pp-btn-primary flex-1 cursor-pointer"
              >
                Add to Cart / Quote
              </button>
              <button
                type="button"
                onClick={() => navigate(`/configure/?model=${encodeURIComponent(product.sku)}`)}
                className="pp-btn-outline flex-1 cursor-pointer"
              >
                <Sliders className="w-4 h-4" />
                Customize in Configurator
              </button>
            </div>

            {/* Compare Toggle */}
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#136EB4] hover:text-[#2490E3] cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>{isCompared ? 'Added to Compare (click to remove)' : 'Add to Compare'}</span>
            </button>

            {/* Trust Notes */}
            <div className="pt-4 border-t border-[#D8E0EA] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#10112A]/75">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#136EB4] shrink-0 mt-0.5" />
                <span>Ships fully assembled in North America from Barrie, Ontario.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#136EB4] shrink-0 mt-0.5" />
                <span>Production never starts without your written mockup approval.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pp-inset py-[clamp(36px,4vw,72px)] border-t border-[#D8E0EA]">
          <h2 className="text-pp-35 font-semibold text-[#10112A] mb-8">
            More from the {product.tag}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((p) => (
              <ProductCard key={p.sku} item={productToCard(p)} />
            ))}
          </div>
        </section>
      )}

      <UspRow />
    </div>
  );
};
