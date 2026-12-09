"use client";

import Link from "next/link";
import Image from "next/image";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { InventoryProduct } from "@/lib/services/product.service";

export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  images: string[];
  badge?: string;
  rating: number;
  numReviews: number;
  category: string;
  subCategory: string;
  stock: number;
  description: string;
};

function mapInventoryProducts(items: InventoryProduct[]): Product[] {
  return items.map((item) => ({
    id: item._id,
    name: item.name,
    brand: item.brand,
    price: item.price,
    image: item.images[0] || "/images/hero-living.png",
    images: item.images.length ? item.images : ["/images/hero-living.png"],
    badge: item.stock === 0 ? "Sold out" : item.stock <= 5 ? "Low stock" : item.rating >= 4.9 ? "Best seller" : undefined,
    rating: item.rating || 4.8,
    numReviews: item.numReviews || 0,
    category: item.category,
    subCategory: item.subCategory,
    stock: item.stock,
    description: item.description,
  }));
}

const categories = [
  ["Living", "Relaxed pieces for daily rituals", "/images/hero-living.png"],
  ["Dining", "Objects made to gather around", "/images/stoneware.png"],
  ["Textiles", "Layers with lasting softness", "/images/textiles.png"],
];

function money(value: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value); }

const BAG_STORAGE_KEY = "nova-shopping-bag";
const BAG_UPDATED_EVENT = "nova-shopping-bag-updated";
const EMPTY_BAG: Product[] = [];
let cachedBagRaw: string | null | undefined;
let cachedBag: Product[] = EMPTY_BAG;

function readBag() {
  if (typeof window === "undefined") return EMPTY_BAG;
  const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
  if (saved === cachedBagRaw) return cachedBag;
  cachedBagRaw = saved;
  try { const items = saved ? JSON.parse(saved) : []; cachedBag = Array.isArray(items) ? items as Product[] : EMPTY_BAG; }
  catch { cachedBag = EMPTY_BAG; }
  return cachedBag;
}

function writeBag(items: Product[]) {
  const serialized = JSON.stringify(items);
  cachedBagRaw = serialized;
  cachedBag = items;
  window.localStorage.setItem(BAG_STORAGE_KEY, serialized);
  window.dispatchEvent(new Event(BAG_UPDATED_EVENT));
}

function useShoppingBag() {
  const cart = useSyncExternalStore(
    (notify) => { window.addEventListener("storage", notify); window.addEventListener(BAG_UPDATED_EVENT, notify); return () => { window.removeEventListener("storage", notify); window.removeEventListener(BAG_UPDATED_EVENT, notify); }; },
    readBag,
    () => EMPTY_BAG,
  );
  return { cart, addItem: (product: Product, quantity = 1) => writeBag([...readBag(), ...Array(quantity).fill(product)]), removeItem: (index: number) => writeBag(readBag().filter((_, itemIndex) => itemIndex !== index)), clearBag: () => writeBag([]) };
}

function SearchIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4 4" /></svg>; }
function UserIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.25" /><path d="M5.5 20c.7-3.25 3-5 6.5-5s5.8 1.75 6.5 5" /></svg>; }
function BagIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1 11H6l-1-11Z" /><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2" /></svg>; }

function SearchDialog({ close, items }: { close: () => void; items: Product[] }) {
  const [query, setQuery] = useState("");
  const results = query.trim()
    ? items.filter((product) => `${product.name} ${product.brand} ${product.category} ${product.subCategory}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : items.slice(0, 4);
  return <div className="search-layer" role="dialog" aria-modal="true" aria-label="Search products"><button className="search-backdrop" onClick={close} aria-label="Close search" /><div className="search-dialog"><div className="search-dialog-head"><p className="eyebrow">Find your next favourite</p><button className="close" onClick={close} aria-label="Close search">×</button></div><label className="search-field"><SearchIcon /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, collections and more" aria-label="Search products" /></label><div className="search-results">{results.length ? results.map((product) => <Link href={`/products/${product.id}`} onClick={close} className="search-result" key={product.id}><Image src={product.image} alt="" width={70} height={84} /><span><strong>{product.name}</strong><small>{product.brand} · {money(product.price)}</small></span><span>→</span></Link>) : <p className="empty">No pieces found for “{query}”.</p>}</div><Link className="text-link search-all" href="/products" onClick={close}>View all products</Link></div></div>;
}

function Header({ count, onCart, searchItems = [] }: { count: number; onCart: () => void; searchItems?: Product[] }) {
  const { data: session, status } = useSession();
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    function handleOutside(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setAccountOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [accountOpen]);

  return <>
    <div className="announcement">Complimentary shipping on orders over $150</div>
    <header className="site-header"><div className="shell nav">
      <Link className="brand" href="/">NOVA</Link>
      <nav className="nav-links" aria-label="Main navigation"><Link href="/products">Shop all</Link><Link href="/categories">Collections</Link><Link href="/about">Our story</Link><Link href="/contact">Journal</Link></nav>
      <div className="nav-actions">
        <button className="icon-button" onClick={() => setSearchOpen(true)} aria-label="Search"><SearchIcon /></button>
        <div className="account-wrap" ref={accountRef}>
          <button className="icon-button" onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen} aria-label="Account menu"><UserIcon /></button>
          {accountOpen && (
            <div className="account-menu">
              {status === "authenticated" && session?.user ? (
                <>
                  <strong>{session.user.name || "NOVA member"}</strong>
                  <p>{session.user.email}</p>
                  <div style={{ display: "grid", gap: "8px" }}>
                    {session.user.role === "ADMIN" && (
                      <Link className="button button-light" href="/admin" onClick={() => setAccountOpen(false)}>
                        Inventory admin →
                      </Link>
                    )}
                    <button
                      type="button"
                      className="button"
                      onClick={() => {
                        setAccountOpen(false);
                        void signOut({ callbackUrl: "/" });
                      }}
                    >
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <strong>Welcome to NOVA</strong>
                  <p>Create an account to save favourites and follow orders.</p>
                  <div style={{ display: "grid", gap: "8px" }}>
                    <Link className="button" href="/login" onClick={() => setAccountOpen(false)}>Sign in</Link>
                    <Link className="button button-light" href="/register" onClick={() => setAccountOpen(false)}>Create account</Link>
                    <Link className="text-link" href="/admin/login" onClick={() => setAccountOpen(false)} style={{ textAlign: "center", fontSize: "12px", marginTop: "4px" }}>
                      Admin sign in
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <button className="icon-button" onClick={onCart} aria-label="Open shopping bag"><BagIcon />{count > 0 && <span className="cart-count">{count}</span>}</button>
      </div>
    </div></header>{searchOpen && <SearchDialog close={() => setSearchOpen(false)} items={searchItems} />}
  </>;
}

function Footer() {
  return <footer className="footer"><div className="shell"><div className="footer-grid"><div><Link className="brand" href="/">NOVA</Link><p>Thoughtfully made objects for a slower, more beautiful everyday.</p></div><div><h4>Shop</h4><Link href="/products">New arrivals</Link><Link href="/products">Best sellers</Link><Link href="/categories">All collections</Link></div><div><h4>About</h4><Link href="/about">Our story</Link><Link href="/contact">Contact</Link><Link href="/terms">Shipping & returns</Link></div><div><h4>Follow along</h4><a href="#newsletter">Newsletter</a><a href="#instagram">Instagram</a><a href="#pinterest">Pinterest</a></div></div><div className="copyright">© 2026 NOVA HOME. Made for the everyday.</div></div></footer>;
}

function ProductCard({ product, add }: { product: Product; add: (product: Product) => void }) {
  const [liked, setLiked] = useState(false);
  return <article className="product-card"><div className="product-image"><Link className="product-visual" href={`/products/${product.id}`} aria-label={`View ${product.name}`}><Image src={product.image} alt={product.name} width={900} height={1100} />{product.badge && <span className="pill">{product.badge}</span>}</Link><button className={`heart ${liked ? "active" : ""}`} onClick={() => setLiked(!liked)} aria-label={`Save ${product.name}`}>{liked ? "♥" : "♡"}</button></div><div className="product-info"><span className="product-brand">{product.brand}</span><Link href={`/products/${product.id}`} className="product-name">{product.name}</Link><div className="product-bottom"><span className="price">{money(product.price)}</span><span className="rating">★ {product.rating}</span></div><button className="quick-add" onClick={() => add(product)}>Add to bag</button></div></article>;
}

function CartDrawer({ items, open, close, remove }: { items: Product[]; open: boolean; close: () => void; remove: (id: number) => void }) {
  const total = items.reduce((sum, item) => sum + item.price, 0);
  return <aside className={`drawer ${open ? "open" : ""}`} aria-label="Shopping bag"><div className="drawer-backdrop" onClick={close} /><div className="cart-drawer"><div className="drawer-header"><h2>Your bag <small>({items.length})</small></h2><button className="close" onClick={close} aria-label="Close bag">×</button></div><div className="drawer-items">{items.length === 0 ? <p className="empty">Your bag is waiting for something lovely.</p> : items.map((item, index) => <div className="cart-item" key={`${item.id}-${index}`}><Image src={item.image} alt="" width={82} height={95} /><div><h3>{item.name}</h3><p>{item.brand}</p><p>{money(item.price)}</p></div><button className="remove" onClick={() => remove(index)} aria-label={`Remove ${item.name}`}>×</button></div>)}</div><div className="drawer-total"><div><span>Subtotal</span><span>{money(total)}</span></div>{items.length ? <Link className="button" href="/checkout" onClick={close} style={{ width: "100%" }}>Checkout securely →</Link> : <Link className="button button-light" href="/products" onClick={close} style={{ width: "100%" }}>Continue shopping</Link>}</div></div></aside>;
}

export function SiteShell({
  initialProducts = [],
  children,
}: {
  initialProducts?: InventoryProduct[];
  children: React.ReactNode;
}) {
  const { cart, removeItem } = useShoppingBag();
  const [open, setOpen] = useState(false);
  const searchItems = useMemo(() => mapInventoryProducts(initialProducts), [initialProducts]);
  return (
    <>
      <Header count={cart.length} onCart={() => setOpen(true)} searchItems={searchItems} />
      {children}
      <Footer />
      <CartDrawer items={cart} open={open} close={() => setOpen(false)} remove={removeItem} />
    </>
  );
}

export function HomePage({ initialProducts = [] }: { initialProducts?: InventoryProduct[] }) {
  const { cart, addItem, removeItem } = useShoppingBag(); const [open, setOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const catalog = useMemo(() => mapInventoryProducts(initialProducts), [initialProducts]);
  const add = (product: Product) => { addItem(product); setOpen(true); };
  return <><Header count={cart.length} onCart={() => setOpen(true)} searchItems={catalog} /><main><section className="hero shell"><div className="hero-grid"><div className="hero-copy"><p className="eyebrow">The spring edit / 2026</p><h1>Made for the <em>way</em> you live.</h1><p>Thoughtful objects, quiet colours and natural materials for a home that feels entirely yours.</p><Link className="button" href="/products">Explore the collection <span>→</span></Link></div><div className="hero-art"><Image src="/images/hero-living.png" alt="A calm, light-filled living room" width={1300} height={1500} priority /><span className="hero-tag">New season, slow living</span></div></div></section><section className="trust-row"><div className="trust"><span>✦</span>Mindfully sourced materials</div><div className="trust"><span>✦</span>Made to be lived with</div><div className="trust"><span>✦</span>Easy 30-day returns</div></section><section className="shell section"><div className="section-top"><div><p className="eyebrow">Shop by feeling</p><h2 className="section-title">A space for every mood.</h2></div><Link className="text-link" href="/categories">Explore all</Link></div><div className="category-grid">{categories.map(([name, description, image]) => <Link className="category-card" href={`/categories/${name.toLowerCase()}`} key={name}><Image src={image} alt="" width={1000} height={900} /><div className="category-content"><h3>{name}</h3><p>{description} →</p></div></Link>)}</div></section><section className="shell section" style={{ paddingTop: 0 }}><div className="section-top"><div><p className="eyebrow">Collected for now</p><h2 className="section-title">Fresh arrivals, lasting appeal.</h2></div><Link className="text-link" href="/products">Shop all pieces</Link></div><div className="product-grid">{catalog.slice(0, 4).map((product) => <ProductCard product={product} add={add} key={product.id} />)}</div></section><section className="story"><div className="story-grid"><div className="story-image"><Image src="/images/stoneware.png" alt="Handmade stoneware on an oak dining table" width={1200} height={900} /></div><div className="story-copy"><p className="eyebrow">Our point of view</p><h2>Less, but better — every day.</h2><p>We choose objects with a point of view: honest materials, generous forms and a reason to be kept for years. No noise, just the things that help a room feel like home.</p><Link className="button" href="/about">Meet NOVA <span>→</span></Link></div></div></section><section id="newsletter" className="newsletter"><p className="eyebrow">A note from NOVA</p><h2>Good things, occasionally.</h2><p>New collections, studio stories and 10% off your first order.</p>{subscribed ? <div className="form-message success" role="status" style={{ maxWidth: 420, margin: "24px auto 0" }}><strong>Welcome to NOVA.</strong><span>Check your inbox for your 10% welcome code.</span></div> : <form className="signup" onSubmit={(event) => { event.preventDefault(); if (!newsletterEmail.trim()) return; setSubscribed(true); setNewsletterEmail(""); }}><input type="email" required value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} placeholder="Your email address" aria-label="Email address" /><button type="submit">Join us →</button></form>}</section></main><Footer /><CartDrawer items={cart} open={open} close={() => setOpen(false)} remove={removeItem} /></>;
}

const PAGE_SIZE = 12;

export function ProductsPage({
  initialProducts = [],
  initialCategory,
}: {
  initialProducts?: InventoryProduct[];
  initialCategory?: string;
}) {
  const { cart, addItem, removeItem } = useShoppingBag();
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState("featured");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceBands, setPriceBands] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const catalog = useMemo(() => mapInventoryProducts(initialProducts), [initialProducts]);

  const filtered = useMemo(() => {
    return catalog.filter((item) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.some((cat) => cat.toLowerCase() === item.category.toLowerCase())
      ) {
        return false;
      }
      if (inStockOnly && item.stock <= 0) return false;
      if (priceBands.length > 0) {
        const matchesBand = priceBands.some((band) => {
          if (band === "under-100") return item.price < 100;
          if (band === "100-200") return item.price >= 100 && item.price <= 200;
          if (band === "200-plus") return item.price > 200;
          return true;
        });
        if (!matchesBand) return false;
      }
      return true;
    });
  }, [catalog, selectedCategories, inStockOnly, priceBands]);

  const listed = useMemo(
    () =>
      [...filtered].sort((a, b) =>
        sort === "price-asc"
          ? a.price - b.price
          : sort === "price-desc"
            ? b.price - a.price
            : sort === "rating"
              ? b.rating - a.rating
              : 0
      ),
    [filtered, sort]
  );

  const totalPages = Math.max(1, Math.ceil(listed.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = listed.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const add = (product: Product) => {
    addItem(product);
    setOpen(true);
  };

  function toggleCategory(name: string) {
    setPage(1);
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  }

  function togglePriceBand(band: string) {
    setPage(1);
    setPriceBands((prev) =>
      prev.includes(band) ? prev.filter((item) => item !== band) : [...prev, band]
    );
  }

  return <>
    <Header count={cart.length} onCart={() => setOpen(true)} searchItems={catalog} />
    <main>
      <section className="page-intro">
        <p className="eyebrow">The complete collection</p>
        <h1>{initialCategory ? `${initialCategory} collection.` : "Considered essentials."}</h1>
        <p>Beautifully useful things for every room, selected to sit together with ease.</p>
      </section>
      <div className="shell shop-layout">
        <aside className="filters">
          <div className="filter">
            <h3>Category</h3>
            {["Living", "Dining", "Lighting", "Textiles", "Decor"].map((name) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={selectedCategories.some((cat) => cat.toLowerCase() === name.toLowerCase())}
                  onChange={() => toggleCategory(name)}
                />
                {name}
              </label>
            ))}
          </div>
          <div className="filter">
            <h3>Availability</h3>
            <label>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(event) => {
                  setPage(1);
                  setInStockOnly(event.target.checked);
                }}
              />
              In stock
            </label>
          </div>
          <div className="filter">
            <h3>Price</h3>
            <label>
              <input
                type="checkbox"
                checked={priceBands.includes("under-100")}
                onChange={() => togglePriceBand("under-100")}
              />
              Under $100
            </label>
            <label>
              <input
                type="checkbox"
                checked={priceBands.includes("100-200")}
                onChange={() => togglePriceBand("100-200")}
              />
              $100 — $200
            </label>
            <label>
              <input
                type="checkbox"
                checked={priceBands.includes("200-plus")}
                onChange={() => togglePriceBand("200-plus")}
              />
              $200+
            </label>
          </div>
        </aside>
        <section>
          <div className="product-toolbar">
            <span>Showing {paged.length} of {listed.length} thoughtfully selected pieces</span>
            <label>
              Sort{" "}
              <select
                value={sort}
                onChange={(event) => {
                  setPage(1);
                  setSort(event.target.value);
                }}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>
          <div className="product-grid">
            {paged.map((product) => (
              <ProductCard product={product} add={add} key={product.id} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  className={safePage === pageNum ? "active" : ""}
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}
              {safePage < totalPages && (
                <button onClick={() => setPage(safePage + 1)} aria-label="Next page">
                  →
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
    <Footer />
    <CartDrawer items={cart} open={open} close={() => setOpen(false)} remove={removeItem} />
  </>;
}

export function ProductDetailPage({
  product: rawProduct,
  related: rawRelated = [],
}: {
  product: InventoryProduct;
  related?: InventoryProduct[];
}) {
  const product = useMemo(() => mapInventoryProducts([rawProduct])[0], [rawProduct]);
  const related = useMemo(() => mapInventoryProducts(rawRelated), [rawRelated]);
  const gallery = [product.image, "/images/lamp.png", "/images/stoneware.png", "/images/textiles.png"];
  const [activeImage, setActiveImage] = useState(0); const [quantity, setQuantity] = useState(1); const [variant, setVariant] = useState("Natural"); const { cart, addItem, removeItem } = useShoppingBag(); const [open, setOpen] = useState(false); const [liked, setLiked] = useState(false);
  const add = (item: Product) => { addItem(item, quantity); setOpen(true); };
  return <><Header count={cart.length} onCart={() => setOpen(true)} searchItems={[product, ...related]} /><main><div className="shell breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/products">Shop</Link><span>/</span><span>{product.name}</span></div><section className="shell detail-grid"><div className="detail-gallery"><div className="detail-thumbs">{gallery.map((image, index) => <button className={activeImage === index ? "selected" : ""} onClick={() => setActiveImage(index)} key={`${image}-${index}`} aria-label={`View image ${index + 1}`}><Image src={image} alt="" width={105} height={130} /></button>)}</div><div className="detail-main-image"><Image src={gallery[activeImage]} alt={product.name} width={1000} height={1200} priority />{product.badge && <span className="pill">{product.badge}</span>}</div></div><div className="detail-info"><div className="detail-topline"><span className="product-brand">{product.brand}</span><button className={`heart detail-heart ${liked ? "active" : ""}`} onClick={() => setLiked(!liked)} aria-label={`Save ${product.name}`}>{liked ? "♥" : "♡"}</button></div><h1>{product.name}</h1><div className="detail-rating"><span>★★★★★</span> <strong>{product.rating}</strong> <a href="#reviews">{product.numReviews} reviews</a></div><p className="detail-price">{money(product.price)}</p><p className="detail-description">{product.description}</p><div className="detail-option"><div><strong>Colour</strong><span>{variant}</span></div><div className="swatches"><button className={variant === "Natural" ? "chosen natural" : "natural"} onClick={() => setVariant("Natural")} aria-label="Natural colour" /><button className={variant === "Moss" ? "chosen moss" : "moss"} onClick={() => setVariant("Moss")} aria-label="Moss colour" /><button className={variant === "Clay" ? "chosen clay" : "clay"} onClick={() => setVariant("Clay")} aria-label="Clay colour" /></div></div><div className="detail-actions"><div className="quantity" aria-label="Quantity selector"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">−</button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(8, quantity + 1))} aria-label="Increase quantity">+</button></div><button className="button detail-add" disabled={product.stock === 0} onClick={() => add(product)}>{product.stock === 0 ? "Out of stock" : `Add to bag — ${money(product.price * quantity)}`}</button></div><div className="detail-assurances"><div><span>✦</span><p><strong>Free shipping over $150</strong><br />Delivered in 3–5 business days.</p></div><div><span>↺</span><p><strong>Easy 30-day returns</strong><br />Made for your home, risk free.</p></div></div><details className="detail-details" open><summary>Details & care <span>+</span></summary><p>Crafted with natural materials for everyday living. Dust with a soft dry cloth and avoid prolonged direct sunlight.</p></details><details className="detail-details"><summary>Shipping & returns <span>+</span></summary><p>Orders are carefully packed in our studio. Return unused items in original condition within 30 days.</p></details></div></section><section id="reviews" className="shell review-strip"><div><p className="eyebrow">Loved at home</p><h2>“A piece that makes the whole room feel calmer.”</h2></div><div><span className="rating">★★★★★</span><p>— Verified NOVA customer</p></div></section><section className="shell section"><div className="section-top"><div><p className="eyebrow">You may also like</p><h2 className="section-title">Complements for your space.</h2></div><Link className="text-link" href="/products">Shop all</Link></div><div className="product-grid">{related.map((item) => <ProductCard product={item} add={(picked) => { addItem(picked); setOpen(true); }} key={item.id} />)}</div></section></main><Footer /><CartDrawer items={cart} open={open} close={() => setOpen(false)} remove={removeItem} /></>;
}

export function CheckoutPage() {
  const { cart, clearBag, removeItem } = useShoppingBag();
  const [complete, setComplete] = useState(false); const [bagOpen, setBagOpen] = useState(false);
  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 15;
  const total = subtotal + shipping;
  if (complete) return <><Header count={0} onCart={() => undefined} /><main className="checkout-success"><p className="eyebrow">Order confirmed · #NV-2026</p><h1>Thank you for your order.</h1><p>Your NOVA pieces are being prepared with care. We&apos;ll send your confirmation and delivery details shortly.</p><Link className="button" href="/products">Continue shopping →</Link></main><Footer /></>;
  return <><Header count={cart.length} onCart={() => setBagOpen(true)} /><main><section className="page-intro"><p className="eyebrow">Secure checkout</p><h1>Almost home.</h1><p>Complete your details and we&apos;ll take care of the rest.</p></section>{cart.length ? <form className="shell checkout-layout" onSubmit={(event) => { event.preventDefault(); clearBag(); setComplete(true); }}><section className="checkout-form"><h2>Delivery details</h2><div className="form-grid"><label>First name<input required name="firstName" /></label><label>Last name<input required name="lastName" /></label></div><label>Email address<input required type="email" name="email" /></label><label>Address<input required name="address" /></label><div className="form-grid"><label>City<input required name="city" /></label><label>Postcode<input required name="postcode" /></label></div><h2>Payment</h2><label className="payment-option"><input type="radio" defaultChecked name="payment" /> Cash on delivery <span>Pay when it arrives</span></label><button className="button" type="submit">Place order — {money(total)}</button></section><aside className="checkout-summary"><h2>Order summary</h2>{cart.map((item, index) => <div className="checkout-item" key={`${item.id}-${index}`}><Image src={item.image} alt="" width={60} height={70} /><span>{item.name}<small>{item.brand}</small></span><strong>{money(item.price)}</strong></div>)}<div className="checkout-total" style={{ fontSize: "13px", color: "var(--muted)", borderBottom: "1px solid #dfd9ce", paddingBottom: "12px" }}><span>Shipping</span><span>{shipping === 0 ? "Complimentary" : money(shipping)}</span></div><div className="checkout-total"><span>Total</span><strong>{money(total)}</strong></div></aside></form> : <section className="checkout-success"><p className="eyebrow">Your bag is empty</p><h1>Find something lovely.</h1><Link className="button" href="/products">Shop products →</Link></section>}</main><Footer /><CartDrawer items={cart} open={bagOpen} close={() => setBagOpen(false)} remove={removeItem} /></>;
}
