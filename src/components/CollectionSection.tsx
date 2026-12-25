import { ChevronDown, Heart, Plus, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES } from '../data/catalog';
import type { FavoriteItem, Product, ProductCategory, SortOption } from '../types/shop';
import { filterAndSortProducts, formatPrice } from '../utils/shopLogic';

interface CollectionSectionProps {
  products: Product[];
  favorites: FavoriteItem[];
  onSelectProduct: (product: Product, initialSwatchIndex: number) => void;
  onQuickAdd: (product: Product, swatchIndex: number) => void;
  onToggleFavorite: (product: Product, swatchIndex: number) => void;
}

export function CollectionSection({
  products,
  favorites,
  onSelectProduct,
  onQuickAdd,
  onToggleFavorite,
}: CollectionSectionProps) {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedSwatches, setSelectedSwatches] = useState<Record<string, number>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const visibleProducts = filterAndSortProducts(products, category, searchQuery, sortBy);
  const favIds = new Set(favorites.map((f) => f.productId));

  return (
    <section id="collection" className="py-20 sm:py-24 bg-[#FFF9F0]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Heading + Search & Sort */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#876A56] mb-2">
              Studio collection <span aria-hidden="true" className="mx-1.5">·</span> Buttercream, Peach &amp; Cocoa
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#3B281E]">
              Handcrafted essentials
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <label htmlFor="catalog-search" className="sr-only">
                Search by product or device model
              </label>
              <Search
                className="w-4 h-4 text-[#876A56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search MacBook, AirPods..."
                className="w-full sm:w-64 pl-10 pr-4 py-2 text-sm bg-white border border-[#E8D5C0] rounded-full text-[#3B281E] placeholder:text-[#9A7E6A] focus:border-[#C97450] focus:outline-none transition-colors min-h-[42px]"
              />
            </div>

            <div className="relative">
              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full sm:w-auto appearance-none pl-4 pr-10 py-2 text-sm bg-white border border-[#E8D5C0] rounded-full text-[#3B281E] focus:border-[#C97450] focus:outline-none cursor-pointer min-h-[42px]"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown
                className="w-4 h-4 text-[#876A56] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Category segmented control */}
        <div
          role="group"
          aria-label="Filter by category"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8"
        >
          {CATEGORIES.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item.id)}
                className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                  active
                    ? 'bg-[#3B281E] text-[#FFF9F0]'
                    : 'bg-[#FCECD8] text-[#6E4F3A] hover:bg-[#F6DFC5] hover:text-[#3B281E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 3-Column Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="py-16 text-center bg-[#FFF3E4] rounded-3xl border border-[#E8D5C0]">
            <p className="font-display text-xl text-[#3B281E] mb-2">No pieces matched your search</p>
            <p className="text-sm text-[#6E4F3A] mb-5">
              Try searching for &ldquo;MacBook&rdquo;, &ldquo;AirPods 4&rdquo;, &ldquo;Sony&rdquo;, or &ldquo;daisy&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 text-xs font-medium rounded-full bg-[#3B281E] text-[#FFF9F0] hover:bg-[#52392B] transition-colors cursor-pointer"
            >
              Show all pieces
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleProducts.map((product) => {
              const swatchIndex = selectedSwatches[product.id] ?? 0;
              const activeSwatch = product.swatches[swatchIndex] || product.swatches[0];
              const isBroken = brokenImages[product.id];
              const isFav = favIds.has(product.id);

              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-white rounded-3xl border border-[#E8D5C0] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-18px_rgba(59,40,30,0.2)]"
                >
                  {/* Studio photo frame with subtle live yarn color halo & multiply tint */}
                  <div
                    className="relative aspect-[4/3] w-full overflow-hidden transition-colors duration-300"
                    style={{ backgroundColor: activeSwatch.accentHex }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product, swatchIndex)}
                      aria-label={`Customize ${product.name}`}
                      className="block w-full h-full cursor-pointer text-left"
                    >
                      {isBroken ? (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                          <Sparkles className="w-6 h-6 text-[#6E4F3A] mb-2" aria-hidden="true" />
                          <span className="font-display text-lg text-[#3B281E]">{product.name}</span>
                        </div>
                      ) : (
                        <>
                          <img
                            src={product.image}
                            alt={product.imageAlt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                          {/* Subtle BlendMode.Multiply-equivalent live colorway wash */}
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none transition-all duration-300 mix-blend-multiply"
                            style={{
                              backgroundColor: activeSwatch.tintHex,
                              opacity: swatchIndex === 0 ? 0.04 : activeSwatch.tintOpacity,
                            }}
                          />
                        </>
                      )}
                    </button>

                    {/* Favorite heart button */}
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(product, swatchIndex)}
                      aria-label={isFav ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
                      aria-pressed={isFav}
                      className="absolute top-3 right-3 w-10 h-10 inline-flex items-center justify-center rounded-full bg-[#FFF9F0]/90 backdrop-blur-sm border border-[#E8D5C0] text-[#3B281E] hover:bg-white transition-transform hover:scale-105 cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${isFav ? 'fill-[#C97450] text-[#C97450]' : 'text-[#6E4F3A]'}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Card body */}
                  <div className="p-6 flex flex-col flex-1">
                    <div className="text-xs text-[#876A56] mb-2">
                      {product.categoryLabel} <span aria-hidden="true" className="mx-1">·</span>{' '}
                      <span className={product.availability === 'In Stock' ? 'text-[#6E8F6B]' : 'text-[#C97450]'}>
                        {product.availability}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product, swatchIndex)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-display text-lg font-medium text-[#3B281E] group-hover:text-[#C97450] transition-colors">
                        {product.name}
                      </h3>
                    </button>

                    <p className="mt-1.5 text-sm text-[#6E4F3A] leading-relaxed line-clamp-2">
                      {product.tagline}
                    </p>

                    {/* Live micro yarn-dot picker */}
                    <div className="mt-4 mb-5 flex items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        {product.swatches.slice(0, 6).map((swatch, idx) => {
                          const isSelected = idx === swatchIndex;
                          return (
                            <button
                              key={swatch.id}
                              type="button"
                              aria-label={`Preview ${swatch.name} yarn for ${product.name}`}
                              aria-pressed={isSelected}
                              title={swatch.name}
                              onClick={() =>
                                setSelectedSwatches((prev) => ({ ...prev, [product.id]: idx }))
                              }
                              className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                                isSelected
                                  ? 'ring-2 ring-offset-2 ring-[#3B281E] border-black/10 scale-105'
                                  : 'border-black/15 hover:scale-105'
                              }`}
                              style={{ backgroundColor: swatch.hex }}
                            />
                          );
                        })}
                      </div>
                      <span className="text-xs text-[#876A56] ml-1 truncate">
                        {activeSwatch.name}
                      </span>
                    </div>

                    {/* Price & Quick Add / Customize */}
                    <div className="mt-auto pt-5 flex items-center justify-between gap-2 border-t border-[#F4E8DA]">
                      <span className="text-[15px] font-semibold text-[#3B281E] tabular-nums">
                        {formatPrice(product.price)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product, swatchIndex)}
                          className="text-xs font-medium text-[#6E4F3A] hover:text-[#C97450] transition-colors cursor-pointer px-2 py-2 whitespace-nowrap"
                        >
                          Customize
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product, swatchIndex)}
                          aria-label={`Quick add ${product.name} in ${activeSwatch.name} to bag`}
                          className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-full bg-[#FCECD8] text-[#3B281E] hover:bg-[#E89D7A] transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
