"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SiteShell } from "@/components/storefront";
import type { InventoryProduct } from "@/lib/services/product.service";

const COLLECTION_META = [
  {
    name: "Living",
    tagline: "Relaxed silhouettes and honest timber for everyday gathering.",
    image: "/images/hero-living.png",
  },
  {
    name: "Dining",
    tagline: "Tactile stoneware, solid oak tables, and washed flax linen.",
    image: "/images/stoneware.png",
  },
  {
    name: "Lighting",
    tagline: "Warm diffused lamps and pendants designed for calm evenings.",
    image: "/images/lamp.png",
  },
  {
    name: "Textiles",
    tagline: "Merino wool throws, stonewashed bedding, and hand-loomed rugs.",
    image: "/images/textiles.png",
  },
  {
    name: "Decor",
    tagline: "Quiet vessels, travertine trays, and enduring objects for shelves.",
    image: "/images/stoneware.png",
  },
];

export function CollectionsView({ initialProducts }: { initialProducts: InventoryProduct[] }) {
  const collections = useMemo(() => {
    return COLLECTION_META.map((meta) => {
      const items = initialProducts.filter(
        (item) => item.category.toLowerCase() === meta.name.toLowerCase()
      );
      const minPrice = items.length ? Math.min(...items.map((item) => item.price)) : 0;
      return {
        ...meta,
        count: items.length,
        minPrice,
        highlights: items.slice(0, 3),
      };
    });
  }, [initialProducts]);

  return (
    <SiteShell initialProducts={initialProducts}>
      <main>
        <section className="page-intro">
          <p className="eyebrow">Curated by room & ritual</p>
          <h1>All collections.</h1>
          <p>
            Explore {initialProducts.length} considered pieces across five signature rooms, crafted
            to live together effortlessly.
          </p>
        </section>

        <section className="shell section">
          <div className="collections-grid">
            {collections.map((collection) => (
              <article className="collection-tile" key={collection.name}>
                <Link
                  href={`/categories/${collection.name.toLowerCase()}`}
                  className="collection-media"
                >
                  <Image
                    src={collection.image}
                    alt={`${collection.name} collection`}
                    width={900}
                    height={700}
                  />
                  <span className="pill">{collection.count} pieces</span>
                </Link>
                <div className="collection-body">
                  <div className="collection-head">
                    <h2>{collection.name}</h2>
                    {collection.minPrice > 0 && (
                      <span>From ${collection.minPrice}</span>
                    )}
                  </div>
                  <p>{collection.tagline}</p>
                  {collection.highlights.length > 0 && (
                    <ul className="collection-list">
                      {collection.highlights.map((item) => (
                        <li key={item._id}>
                          <Link href={`/products/${item._id}`}>
                            <span>{item.name}</span>
                            <small>${item.price}</small>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    className="button button-light"
                    href={`/categories/${collection.name.toLowerCase()}`}
                  >
                    Explore {collection.name} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}

export function AboutView({ initialProducts }: { initialProducts: InventoryProduct[] }) {
  return (
    <SiteShell initialProducts={initialProducts}>
      <main>
        <section className="page-intro">
          <p className="eyebrow">The NOVA story</p>
          <h1>Living, made lighter.</h1>
          <p>
            We believe in the quiet power of a room that welcomes you in—built around honest
            materials and enduring utility.
          </p>
        </section>

        <section className="shell section">
          <div className="story-grid" style={{ border: "1px solid var(--line)" }}>
            <div className="story-image">
              <Image
                src="/images/hero-living.png"
                alt="NOVA studio living space"
                width={1200}
                height={900}
              />
            </div>
            <div className="story-copy">
              <p className="eyebrow">Founded 2021 · Studio & Store</p>
              <h2>Buy less, choose well, keep for years.</h2>
              <p>
                NOVA began with a single conviction: everyday objects deserve the same care as
                architecture. Rather than chasing seasonal trends, we partner with six independent
                workshops to produce small-batch furniture, stoneware, lighting, and textiles.
              </p>
              <Link className="button" href="/products">
                Explore {initialProducts.length} pieces →
              </Link>
            </div>
          </div>
        </section>

        <section className="shell section" style={{ paddingTop: 0 }}>
          <div className="section-top">
            <div>
              <p className="eyebrow">Material honesty</p>
              <h2 className="section-title">What goes into every piece.</h2>
            </div>
          </div>
          <div className="editorial-pillars">
            <div className="pillar-card">
              <span>01</span>
              <h3>Kiln-dried solid timber</h3>
              <p>
                FSC-certified white oak, walnut, and ash finished exclusively with plant-based oils
                so grain and patina deepen gracefully with daily use.
              </p>
            </div>
            <div className="pillar-card">
              <span>02</span>
              <h3>Wheel-thrown stoneware</h3>
              <p>
                High-fired ceramic dinnerware and vessels glazed by hand in small batches—each piece
                carrying subtle, one-of-a-kind tonal variation.
              </p>
            </div>
            <div className="pillar-card">
              <span>03</span>
              <h3>Unbleached flax & wool</h3>
              <p>
                European linen and traceable merino wool woven without harsh optical brighteners for
                breathable softness that improves after every wash.
              </p>
            </div>
          </div>
        </section>

        <section className="trust-row">
          <div className="trust">
            <span>70+</span>Curated studio pieces
          </div>
          <div className="trust">
            <span>6</span>Independent maker partners
          </div>
          <div className="trust">
            <span>100%</span>Plastic-free parcel packaging
          </div>
        </section>
      </main>
    </SiteShell>
  );
}

const JOURNAL_ESSAYS = [
  {
    tag: "Materials · 4 min read",
    title: "How to care for oiled oak and natural stoneware",
    excerpt:
      "Simple seasonal rituals—beeswax conditioning, warm-water rinsing, and letting natural patinas settle without harsh polishes.",
    image: "/images/stoneware.png",
  },
  {
    tag: "Interiors · 5 min read",
    title: "Layering warm light for calmer evenings at home",
    excerpt:
      "Why replacing overhead glare with three low-lumen table and floor lamps immediately softens the rhythm of a living room.",
    image: "/images/lamp.png",
  },
  {
    tag: "Textiles · 3 min read",
    title: "Why stonewashed European flax ages better than cotton",
    excerpt:
      "Inside the long-staple linen weave that breathes in summer, insulates in winter, and softens over a decade of laundering.",
    image: "/images/textiles.png",
  },
];

export function JournalContactView({ initialProducts }: { initialProducts: InventoryProduct[] }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Order inquiry");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <SiteShell initialProducts={initialProducts}>
      <main>
        <section className="page-intro">
          <p className="eyebrow">The NOVA Journal & Studio</p>
          <h1>Notes on slow living.</h1>
          <p>
            Essays on materials, care guides, and a direct line to our studio team for product or
            order questions.
          </p>
        </section>

        <section className="shell section">
          <div className="section-top">
            <div>
              <p className="eyebrow">Latest essays</p>
              <h2 className="section-title">From the studio notebook.</h2>
            </div>
          </div>
          <div className="journal-grid">
            {JOURNAL_ESSAYS.map((essay) => (
              <article className="journal-card" key={essay.title}>
                <div className="journal-image">
                  <Image src={essay.image} alt={essay.title} width={800} height={600} />
                </div>
                <p className="eyebrow" style={{ marginTop: "16px" }}>
                  {essay.tag}
                </p>
                <h3>{essay.title}</h3>
                <p>{essay.excerpt}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="shell section" style={{ paddingTop: 0 }}>
          <div className="contact-split">
            <div className="contact-info">
              <p className="eyebrow">Get in touch</p>
              <h2 className="section-title">Speak with our studio.</h2>
              <p>
                Whether you need fabric swatches, trade pricing for an interior project, or help
                tracking a delivery, our team replies within one business day.
              </p>
              <div className="contact-meta">
                <div>
                  <strong>Email</strong>
                  <a href="mailto:hello@novahome.com">hello@novahome.com</a>
                </div>
                <div>
                  <strong>Studio hours</strong>
                  <span>Monday – Friday, 9:00 AM – 6:00 PM</span>
                </div>
                <div>
                  <strong>Showroom</strong>
                  <span>412 Mercer St, Suite 3B · By appointment</span>
                </div>
              </div>
            </div>

            <div className="contact-card">
              {sent ? (
                <div className="form-message success" role="status">
                  <strong>Message received</strong>
                  <span>
                    Thank you, {name || "friend"}. Our studio team will reply to {email} within one
                    business day.
                  </span>
                  <button
                    type="button"
                    className="button button-light"
                    style={{ marginTop: "12px" }}
                    onClick={() => {
                      setSent(false);
                      setName("");
                      setEmail("");
                      setMessage("");
                    }}
                  >
                    Send another note
                  </button>
                </div>
              ) : (
                <form
                  className="auth-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    setSent(true);
                  }}
                >
                  <label className="auth-field">
                    Your name
                    <input
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Clara Jensen"
                    />
                  </label>
                  <label className="auth-field">
                    Email address
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="auth-field">
                    Topic
                    <select
                      value={topic}
                      onChange={(event) => setTopic(event.target.value)}
                      style={{
                        minHeight: "46px",
                        border: "1px solid #dce1da",
                        background: "#fff",
                        padding: "10px 12px",
                      }}
                    >
                      <option>Order inquiry</option>
                      <option>Product & material question</option>
                      <option>Trade & interior design</option>
                      <option>Press & partnerships</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    Message
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="How can we help?"
                      style={{
                        border: "1px solid #dce1da",
                        background: "#fff",
                        padding: "10px 12px",
                        fontFamily: "inherit",
                      }}
                    />
                  </label>
                  <button type="submit" className="button">
                    Send message →
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}

export function TermsView({ initialProducts }: { initialProducts: InventoryProduct[] }) {
  return (
    <SiteShell initialProducts={initialProducts}>
      <main>
        <section className="page-intro">
          <p className="eyebrow">Shipping, Returns & Care</p>
          <h1>Clear, fair policies.</h1>
          <p>
            Everything you need to know about studio dispatch, complimentary delivery, and 30-day
            home trials.
          </p>
        </section>

        <section className="shell section">
          <div className="terms-grid">
            <div className="pillar-card">
              <span>01 · Delivery</span>
              <h3>Complimentary over $150</h3>
              <p>
                Orders of $150 or more ship free. Orders under $150 carry a flat $15 studio courier
                fee. In-stock pieces dispatch within 24 business hours and arrive in 3–5 business
                days.
              </p>
            </div>
            <div className="pillar-card">
              <span>02 · Returns</span>
              <h3>Easy 30-day home trial</h3>
              <p>
                Live with your piece first. If it isn&apos;t quite right for your room, return unused
                items in original packaging within 30 days for a full refund or studio credit.
              </p>
            </div>
            <div className="pillar-card">
              <span>03 · Guarantee</span>
              <h3>2-year craftsmanship warranty</h3>
              <p>
                Every piece is covered against structural or material defects for two years. If an
                item arrives damaged in transit, we replace it immediately at zero cost.
              </p>
            </div>
          </div>

          <div className="terms-faq">
            <p className="eyebrow">Frequently asked</p>
            <h2 className="section-title" style={{ marginBottom: "22px" }}>
              Common questions.
            </h2>
            <details className="detail-details" open>
              <summary>
                How is fragile stoneware and lighting packed? <span>+</span>
              </summary>
              <p>
                We use 100% plastic-free moulded pulp inserts and double-walled recycled kraft
                cartons tested for parcel transit.
              </p>
            </details>
            <details className="detail-details">
              <summary>
                Can I change my delivery address after placing an order? <span>+</span>
              </summary>
              <p>
                Yes—email hello@novahome.com within 12 hours of ordering and our studio team will
                update the courier label before dispatch.
              </p>
            </details>
            <details className="detail-details">
              <summary>
                How do refunds work for returned items? <span>+</span>
              </summary>
              <p>
                Once your return reaches our studio, refunds are processed within 3 business days to
                your original payment method.
              </p>
            </details>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
