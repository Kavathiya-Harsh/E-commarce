import type { InventoryProduct } from "@/lib/services/product.service";

const CATEGORY_IMAGES: Record<string, string[]> = {
  Living: ["/images/hero-living.png", "/images/stoneware.png", "/images/textiles.png"],
  Lighting: ["/images/lamp.png", "/images/hero-living.png"],
  Dining: ["/images/stoneware.png", "/images/textiles.png"],
  Textiles: ["/images/textiles.png", "/images/hero-living.png"],
  Decor: ["/images/stoneware.png", "/images/lamp.png", "/images/hero-living.png"],
};

type SeedSpec = [
  name: string,
  brand: string,
  category: "Living" | "Dining" | "Lighting" | "Textiles" | "Decor",
  subCategory: string,
  price: number,
  stock: number,
  rating: number,
  numReviews: number,
  description: string
];

const SPECS: SeedSpec[] = [
  // Living (14)
  ["Arc Lounge Chair", "Morrow", "Living", "Seating", 249, 14, 4.9, 18, "A quietly sculptural lounge chair with solid oak framing and natural woven upholstery."],
  ["Pinto Side Table", "Morrow", "Living", "Tables", 179, 8, 4.8, 12, "Compact turned-wood side table designed to sit beside low sofas and reading chairs."],
  ["Sora Low Sofa", "Kanso", "Living", "Seating", 1280, 5, 4.9, 24, "Deep-seated linen sofa with kiln-dried ash legs and feather-wrapped cushions."],
  ["Koto Coffee Table", "Kanso", "Living", "Tables", 420, 11, 4.7, 15, "Wide, low-profile solid oak coffee table with softly chamfered edges."],
  ["Tama Bench", "Morrow", "Living", "Seating", 295, 9, 4.8, 10, "Entryway and dining bench crafted from oiled white oak with a woven rush seat."],
  ["Vero Media Console", "Atelier Sol", "Living", "Storage", 760, 4, 4.7, 9, "Slatted ash media credenza with concealed cable routing and adjustable shelves."],
  ["Nori Ottoman", "Hearth", "Living", "Seating", 190, 16, 4.6, 13, "Upholstered round footstool in textured bouclé for living rooms and studies."],
  ["Bram Bookshelf", "Kanso", "Living", "Storage", 540, 7, 4.8, 11, "Modular open shelving system in matte black steel and natural birch."],
  ["Luma Accent Stool", "Morrow", "Living", "Seating", 135, 22, 4.7, 19, "Turned cedar stool that doubles as a bedside perch or plant stand."],
  ["Hana Daybed", "Kanso", "Living", "Seating", 980, 3, 4.9, 8, "Minimalist slatted timber daybed topped with a tailored wool-blend mattress."],
  ["Dune Lounge Armchair", "Atelier Sol", "Living", "Seating", 390, 0, 4.8, 14, "Wide-arm reading chair in warm cognac leatherette and smoked oak."],
  ["Oslo Nesting Tables", "Morrow", "Living", "Tables", 265, 13, 4.6, 16, "Pair of curved ash nesting tables for flexible living room surfaces."],
  ["Faro Entry Coat Stand", "Atelier Sol", "Living", "Storage", 148, 17, 4.5, 7, "Freestanding tripod coat rack in brushed steel and oiled walnut pegs."],
  ["Silo Magazine Rack", "Alma Home", "Living", "Storage", 88, 25, 4.7, 10, "Architectural canvas and oak sling for newspapers, books, and vinyl."],

  // Dining (14)
  ["Onda Stoneware Set", "Alma Home", "Dining", "Tableware", 58, 22, 4.7, 21, "Hand-glazed everyday stoneware plates and bowls crafted for relaxed dining."],
  ["Riva Dining Table", "Kanso", "Dining", "Tables", 890, 6, 4.9, 17, "Six-seater solid white oak dining table with gently tapered legs."],
  ["Sienna Dining Chair", "Morrow", "Dining", "Seating", 210, 18, 4.8, 29, "Steam-bent backrest dining chair with a contoured natural ash seat."],
  ["Kura Ceramic Pitcher", "Alma Home", "Dining", "Serveware", 52, 28, 4.7, 14, "Wheel-thrown stoneware water and wine carafe with an unglazed foot."],
  ["Miso Ramen Bowls (Set of 4)", "Alma Home", "Dining", "Tableware", 64, 30, 4.8, 33, "Deep speckled ceramic bowls finished in a satin sand glaze."],
  ["Bistro Linen Napkins (Set of 4)", "Hearth", "Dining", "Table Linen", 38, 40, 4.9, 26, "Washed Belgian flax napkins with mitred corners for everyday meals."],
  ["Taro Serving Platter", "Alma Home", "Dining", "Serveware", 68, 15, 4.6, 9, "Oval stoneware platter ideal for shared salads, roasts, and seasonal fruit."],
  ["Nori Espresso Cups (Pair)", "Alma Home", "Dining", "Drinkware", 34, 35, 4.8, 22, "Tactile ribbed ceramic espresso cups with matching saucers."],
  ["Edo Acacia Salad Bowl", "Kanso", "Dining", "Serveware", 74, 12, 4.7, 11, "Hand-turned acacia wood serving bowl with matte beeswax finish."],
  ["Vale Glass Carafe", "Vela Studio", "Dining", "Drinkware", 46, 19, 4.6, 13, "Mouth-blown borosilicate carafe with a cork stopper."],
  ["Sora Bar Stool", "Morrow", "Dining", "Seating", 230, 10, 4.8, 15, "Counter-height oak bar stool with a brushed brass footrest."],
  ["Cove Salt & Pepper Pinch", "Alma Home", "Dining", "Tableware", 29, 42, 4.7, 18, "Minimalist marble and stoneware pinch pots with tiny brass spoons."],
  ["Linen Table Runner", "Hearth", "Dining", "Table Linen", 54, 24, 4.8, 12, "Heavyweight stonewashed linen runner in warm oatmeal."],
  ["Kanso Tea Pot", "Alma Home", "Dining", "Drinkware", 78, 4, 4.9, 20, "Cast-finish stoneware teapot with a removable stainless steel infuser."],

  // Lighting (14)
  ["Mira Table Lamp", "Vela Studio", "Lighting", "Table Lamps", 86, 4, 4.8, 19, "Warm diffused bedside and desk lighting with a matte ceramic base and linen shade."],
  ["Solis Floor Lamp", "Vela Studio", "Lighting", "Floor Lamps", 245, 9, 4.9, 16, "Tall slender brass floor lamp with an adjustable pleated cotton shade."],
  ["Lumen Pendant Light", "Vela Studio", "Lighting", "Pendants", 165, 14, 4.7, 11, "Spun aluminum dome pendant in chalk white for dining tables and islands."],
  ["Kori Paper Lantern", "Kanso", "Lighting", "Pendants", 92, 21, 4.8, 25, "Handcrafted rice-paper globe pendant casting a soft, even glow."],
  ["Tallo Desk Lamp", "Atelier Sol", "Lighting", "Desk Lamps", 138, 12, 4.7, 14, "Articulated matte-sage task lamp with a weighted cast-iron base."],
  ["Vesper Wall Sconce", "Vela Studio", "Lighting", "Wall Lights", 118, 16, 4.6, 8, "Half-moon alabaster wall sconce for hallways and bedside reading."],
  ["Alba Bedside Lamp", "Vela Studio", "Lighting", "Table Lamps", 94, 20, 4.8, 17, "Opal glass mushroom lamp with a three-step warm dimmer."],
  ["Cairn Wireless Lamp", "Atelier Sol", "Lighting", "Portable", 79, 27, 4.9, 31, "Rechargeable outdoor-friendly table lamp with 18-hour battery life."],
  ["Onda Ceramic Sconce", "Alma Home", "Lighting", "Wall Lights", 128, 7, 4.7, 9, "Fluted terracotta wall sconce that washes walls in warm indirect light."],
  ["Nocturne Arc Lamp", "Vela Studio", "Lighting", "Floor Lamps", 310, 5, 4.8, 12, "Sweeping blackened-steel arc floor lamp with a travertine base."],
  ["Mori Rice Table Lamp", "Kanso", "Lighting", "Table Lamps", 68, 0, 4.7, 15, "Low tripod bamboo and washi paper lamp for calm evening corners."],
  ["Bera Linear Pendant", "Atelier Sol", "Lighting", "Pendants", 290, 6, 4.9, 10, "Minimalist linear LED bar in oiled walnut for long dining tables."],
  ["Halo Vanity Light", "Vela Studio", "Lighting", "Wall Lights", 142, 11, 4.6, 7, "Frosted glass globe sconce on a brushed nickel backplate."],
  ["Pebble Night Light", "Vela Studio", "Lighting", "Portable", 44, 34, 4.8, 23, "Soft-touch silicone and oak ambient night light with warm amber glow."],

  // Textiles (14)
  ["Fold Wool Throw", "Hearth", "Textiles", "Throws", 112, 3, 4.9, 28, "Soft brushed merino-blend throw woven in quiet, earthy tones for sofa or bed."],
  ["Linen Duvet Cover", "Hearth", "Textiles", "Bedding", 146, 0, 4.6, 19, "Stonewashed European flax linen duvet cover that softens with every wash."],
  ["Cloud Cotton Quilt", "Hearth", "Textiles", "Bedding", 168, 14, 4.8, 22, "Breathable organic double-gauze cotton quilt in warm ivory."],
  ["Sora Woven Rug (5x8)", "Kanso", "Textiles", "Rugs", 340, 8, 4.9, 16, "Hand-loomed wool and jute flatweave rug with subtle herringbone texture."],
  ["Moss Bouclé Cushion", "Hearth", "Textiles", "Cushions", 48, 32, 4.7, 27, "Square throw pillow in tactile moss-green bouclé with feather insert."],
  ["Clay Linen Pillowcase Pair", "Hearth", "Textiles", "Bedding", 56, 26, 4.8, 15, "Envelope-closure washed flax pillowcases in warm terracotta clay."],
  ["Waffle Bath Towel Set", "Hearth", "Textiles", "Bath", 72, 29, 4.9, 34, "Quick-drying Japanese-inspired honeycomb cotton bath and hand towels."],
  ["Oatmeal Lumbar Pillow", "Hearth", "Textiles", "Cushions", 54, 18, 4.6, 11, "Long linen lumbar cushion with raw-edge flange detailing."],
  ["Knit Alpaca Blanket", "Morrow", "Textiles", "Throws", 185, 7, 4.9, 14, "Chunky rib-knit baby alpaca throw blanket for cold evenings."],
  ["Sheer Linen Curtains (Pair)", "Hearth", "Textiles", "Curtains", 132, 15, 4.7, 13, "Light-filtering unbleached linen drapery panels with hidden tabs."],
  ["Tufted Bath Mat", "Hearth", "Textiles", "Bath", 42, 36, 4.8, 21, "Plush organic cotton bath mat in undyed natural cream."],
  ["Jute Runner Rug", "Kanso", "Textiles", "Rugs", 124, 12, 4.5, 9, "Braided natural jute hallway runner with non-slip cotton backing."],
  ["Velvet Piping Cushion", "Atelier Sol", "Textiles", "Cushions", 58, 20, 4.7, 12, "Soft cotton-velvet cushion in deep forest green with contrast piping."],
  ["Striped Picnic Throw", "Hearth", "Textiles", "Throws", 84, 17, 4.8, 16, "Durable water-resistant wool-cotton blanket with leather carry strap."],

  // Decor (14)
  ["Cove Ceramic Vase", "Alma Home", "Decor", "Vessels", 72, 19, 4.7, 14, "Matte textured vessel shaped for dried botanicals or fresh seasonal branches."],
  ["Noma Wall Mirror", "Vela Studio", "Decor", "Mirrors", 198, 6, 4.9, 20, "Generously proportioned wall mirror with a slender oiled ash frame."],
  ["Travertine Catchall Tray", "Atelier Sol", "Decor", "Trays", 64, 24, 4.8, 18, "Honed Italian travertine tray for keys, jewellery, and bedside essentials."],
  ["Scented Cedar Candle", "Alma Home", "Decor", "Candles", 36, 45, 4.9, 41, "Soy-wax candle poured in a reusable stoneware vessel with cedar and vetiver notes."],
  ["Arch Brass Bookends", "Atelier Sol", "Decor", "Objects", 68, 15, 4.7, 11, "Solid brushed-brass architectural bookends with felt-lined bases."],
  ["Woven Seagrass Basket", "Kanso", "Decor", "Baskets", 52, 28, 4.8, 24, "Hand-plaited storage basket with leather handles for throws or plants."],
  ["Fluted Glass Vase", "Vela Studio", "Decor", "Vessels", 58, 21, 4.6, 13, "Tall smoke-tinted ribbed glass vase for single stems or fuller bouquets."],
  ["Oak Desk Organizer", "Morrow", "Decor", "Objects", 76, 14, 4.8, 15, "Three-compartment solid oak tray for pens, notebooks, and eyewear."],
  ["Brass Taper Holders (Pair)", "Atelier Sol", "Decor", "Candles", 49, 23, 4.7, 16, "Weighted turned-brass taper candle holders with matte satin patina."],
  ["Linen Wall Clock", "Vela Studio", "Decor", "Clocks", 110, 9, 4.8, 12, "Silent-sweep minimalist wall clock with linen-textured dial and oak hands."],
  ["Marble Incense Holder", "Alma Home", "Decor", "Candles", 32, 38, 4.9, 29, "Carved green marble incense dish designed to catch ash cleanly."],
  ["Botanical Print Set", "Atelier Sol", "Decor", "Wall Art", 95, 16, 4.6, 10, "Pair of archival giclée botanical studies on cotton rag paper."],
  ["Terracotta Planter & Saucer", "Alma Home", "Decor", "Vessels", 62, 4, 4.8, 19, "Breathable matte terracotta pot with matching glazed drip saucer."],
  ["Sculptural Knot Object", "Kanso", "Decor", "Objects", 45, 22, 4.7, 11, "Hand-carved ash wood knot accent for bookshelves and coffee tables."],
];

export const SEVENTY_PRODUCTS: InventoryProduct[] = SPECS.map((spec, index) => {
  const [name, brand, category, subCategory, price, stock, rating, numReviews, description] = spec;
  const pool = CATEGORY_IMAGES[category] ?? ["/images/hero-living.png"];
  const image = pool[index % pool.length];
  const day = String((index % 28) + 1).padStart(2, "0");

  return {
    _id: `prod-${index + 1}`,
    name,
    brand,
    category,
    subCategory,
    price,
    stock,
    rating,
    numReviews,
    description,
    images: [image],
    variants: [
      { name: "Colour", value: "Natural", stock: Math.ceil(stock / 2) },
      { name: "Colour", value: "Moss", stock: Math.floor(stock / 2) },
    ],
    isActive: true,
    createdAt: `2026-02-${day}T10:00:00.000Z`,
  };
});
