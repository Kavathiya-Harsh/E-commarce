import Link from "next/link";

export default function NotFound() {
  return (
    <main className="checkout-success">
      <p className="eyebrow">404 · Page not found</p>
      <h1>This room is empty.</h1>
      <p>
        The piece or page you&apos;re looking for may have moved or is no longer in our seasonal
        edit.
      </p>
      <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
        <Link className="button" href="/">
          Return home →
        </Link>
        <Link className="button button-light" href="/products">
          Browse all pieces
        </Link>
      </div>
    </main>
  );
}
