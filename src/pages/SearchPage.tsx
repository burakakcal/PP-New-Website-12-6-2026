import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SEARCH_SUGGESTIONS, searchCatalog } from '../lib/catalog';
import { BLOG_POSTS } from '../data/resources';
import { useApp } from '../lib/store';
import { Link } from '../components/Link';
import { ProductCard } from '../components/ProductGrid';
import { UspRow } from '../components/Sections';

export const SearchPage: React.FC = () => {
  const { searchParams, navigate } = useApp();
  const initialQ = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(initialQ);

  useEffect(() => {
    setInputValue(searchParams.get('q') || '');
  }, [searchParams]);

  const results = useMemo(() => searchCatalog(inputValue), [inputValue]);
  const articles = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return BLOG_POSTS.slice(0, 3);
    const matched = BLOG_POSTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
    );
    return (matched.length > 0 ? matched : BLOG_POSTS).slice(0, 3);
  }, [inputValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputValue.trim();
    navigate(clean ? `/search/?q=${encodeURIComponent(clean)}` : '/search/');
  };

  return (
    <div style={{ paddingTop: 'var(--pp-header-h)' }}>
      {/* Search Header */}
      <section className="bg-[#EEF2F6] border-b border-[#D8E0EA] pp-inset py-[clamp(36px,4vw,68px)]">
        <div className="max-w-3xl">
          <h1 className="text-pp-45 font-semibold text-[#10112A]">
            {inputValue.trim() ? `Search results for "${inputValue.trim()}"` : 'Search Catalog'}
          </h1>
          <p className="mt-2 text-base text-[#10112A]/75">
            Search podiums, lecterns, SKUs, finishes, and professional AV accessories.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#10112A]/55" />
              <input
                type="search"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search our podiums and accessories"
                aria-label="Search podiums and accessories"
                className="w-full h-12 rounded-full bg-[#F8F9FA] border border-[#D8E0EA] pl-12 pr-5 text-base text-[#10112A] focus:border-[#2490E3] focus:outline-none"
              />
            </div>
            <button type="submit" className="pp-btn-primary cursor-pointer">
              Search
            </button>
          </form>

          {/* Quick suggestion shortcuts */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#10112A]/70">
            <span className="font-semibold">Popular:</span>
            {SEARCH_SUGGESTIONS.slice(0, 6).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setInputValue(term);
                  navigate(`/search/?q=${encodeURIComponent(term)}`);
                }}
                className="text-[#136EB4] hover:text-[#2490E3] hover:underline font-medium cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products & Accessories Results */}
      <section className="pp-inset py-[clamp(36px,4vw,68px)]">
        <div className="flex items-baseline justify-between gap-4 mb-7">
          <h2 className="text-pp-35 font-semibold text-[#10112A]">Products</h2>
          <p className="text-sm font-medium text-[#10112A]/70 tabular-nums">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </p>
        </div>

        {results.length === 0 ? (
          <div className="bg-[#EEF2F6] pp-radius p-10 text-center space-y-4">
            <p className="text-lg font-semibold text-[#10112A]">
              No products matched "{inputValue.trim()}".
            </p>
            <p className="text-sm text-[#10112A]/75 max-w-md mx-auto">
              Try searching for a material like Aluminum, Wood, Acrylic, Digital, Accessible, or use
              our 3-step Product Finder.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link href="/find-your-podium/" className="pp-btn-primary">
                Try the Product Finder
              </Link>
              <Link href="/products/" className="pp-btn-outline">
                Browse All Collections
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[701px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-[22px]">
            {results.map((hit) => (
              <ProductCard
                key={`${hit.type}-${hit.id}`}
                item={{
                  id: hit.id,
                  sku: hit.sku,
                  name: hit.name,
                  tag: hit.tag,
                  href: hit.href,
                  priceCad: hit.priceCad,
                  image: hit.image,
                  isStartingAt: hit.isStartingAt,
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Related Blog Articles */}
      <section className="pp-inset py-[clamp(32px,4vw,64px)] border-t border-[#D8E0EA]/80">
        <div className="flex items-end justify-between gap-4 mb-7">
          <h2 className="text-pp-35 font-semibold text-[#10112A]">Related Blog Articles</h2>
          <Link href="/blog/" className="text-sm font-semibold text-[#136EB4] hover:underline">
            Explore All Articles →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {articles.map((art) => (
            <Link
              key={art.slug}
              href={`/blog/${art.slug}/`}
              className="group bg-[#EEF2F6] pp-radius overflow-hidden flex flex-col hover:ring-2 hover:ring-[#2490E3] transition-all"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#D8E0EA]">
                <img
                  src={art.image}
                  alt={art.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#136EB4] mb-1.5">
                    {art.categoryLabel} · {art.readTime}
                  </p>
                  <h3 className="text-lg font-semibold text-[#10112A] group-hover:text-[#136EB4] leading-snug">
                    {art.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#10112A]/80 leading-relaxed line-clamp-3">
                    {art.excerpt}
                  </p>
                </div>
                <span className="mt-4 text-sm font-semibold text-[#136EB4]">Read article →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Still Not Sure? */}
      <section className="pp-inset pb-[clamp(36px,4vw,68px)]">
        <div className="bg-[#EEF2F6] pp-radius p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h2 className="text-pp-30 font-semibold text-[#10112A]">Still Not Sure?</h2>
            <p className="text-sm text-[#10112A]/75 mt-1">
              Explore curated collections or get a personalized recommendation in 3 steps.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/best-sellers/" className="pp-btn-outline text-sm">
              Best Sellers
            </Link>
            <Link href="/new-arrivals/" className="pp-btn-outline text-sm">
              New Arrivals
            </Link>
            <Link href="/on-sale/" className="pp-btn-outline text-sm">
              On Sale
            </Link>
          </div>
        </div>
      </section>

      <UspRow />
    </div>
  );
};
