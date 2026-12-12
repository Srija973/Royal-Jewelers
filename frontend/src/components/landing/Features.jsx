import { useMemo, useState } from "react";
import Container from "../layout/Container";
import Cards from "../ui/Cards";

const CATALOG = [
  {
    id: 1,
    name: "Crown Solitaire Ring",
    material: "Gold",
    type: "Ring",
    brand: "Crown Heritage",
    price: 1850,
    variant: "ring",
    metalColor: "#caa03b",
    gemColor: "#c2f0f7",
  },
  {
    id: 2,
    name: "Empress Ruby Ring",
    material: "Platinum",
    type: "Ring",
    brand: "Royal Atelier",
    price: 3200,
    variant: "ring",
    metalColor: "#e6e7ef",
    gemColor: "#b81d33",
  },
  {
    id: 3,
    name: "Sovereign Pendant",
    material: "Gold",
    type: "Necklace",
    brand: "Sovereign",
    price: 1240,
    variant: "necklace",
    metalColor: "#caa03b",
    gemColor: "#1d4ed8",
  },
  {
    id: 4,
    name: "Duchess Pearl Necklace",
    material: "Silver",
    type: "Necklace",
    brand: "Crown Heritage",
    price: 690,
    variant: "necklace",
    metalColor: "#c4c7d4",
    gemColor: "#f7f3e3",
  },
  {
    id: 5,
    name: "Regal Drop Earrings",
    material: "Gold",
    type: "Earrings",
    brand: "Royal Atelier",
    price: 980,
    variant: "earrings",
    metalColor: "#caa03b",
    gemColor: "#159a5b",
  },
  {
    id: 6,
    name: "Starlight Studs",
    material: "Silver",
    type: "Earrings",
    brand: "Sovereign",
    price: 240,
    variant: "earrings",
    metalColor: "#c4c7d4",
    gemColor: "#bfe8f4",
  },
  {
    id: 7,
    name: "Monarch Tennis Bracelet",
    material: "Platinum",
    type: "Bracelet",
    brand: "Royal Atelier",
    price: 4100,
    variant: "bracelet",
    metalColor: "#e6e7ef",
    gemColor: "#c2f0f7",
  },
  {
    id: 8,
    name: "Garnet Charm Bracelet",
    material: "Silver",
    type: "Bracelet",
    brand: "Crown Heritage",
    price: 320,
    variant: "bracelet",
    metalColor: "#c4c7d4",
    gemColor: "#b81d33",
  },
];

export default function Features({ onAddToCart }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [material, setMaterial] = useState("all");
  const [brand, setBrand] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [favorites, setFavorites] = useState([]);

  function toggleFavorite(productId) {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }

  const filteredProducts = useMemo(() => {
    return CATALOG.filter((item) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.brand.toLowerCase().includes(q) &&
        !item.material.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (type !== "all" && item.type !== type) return false;
      if (material !== "all" && item.material !== material) return false;
      if (brand !== "all" && item.brand !== brand) return false;
      if (priceRange === "under500" && item.price >= 500) return false;
      if (priceRange === "500to1500" && (item.price < 500 || item.price > 1500)) {
        return false;
      }
      if (priceRange === "over1500" && item.price <= 1500) return false;
      return true;
    });
  }, [search, type, material, brand, priceRange]);

  const selectClass =
    "min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-[#1a154b] focus:border-[#1a154b] focus:outline-none";

  return (
    <section className="pb-12">
      <Container>
        {/* Filter bar */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or brand"
              aria-label="Search by name or brand"
              className="min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-xs text-[#1a154b] placeholder:text-slate-400 focus:border-[#1a154b] focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              aria-label="Filter by type"
              className={selectClass}
            >
              <option value="all">All types</option>
              <option value="Ring">Ring</option>
              <option value="Necklace">Necklace</option>
              <option value="Earrings">Earrings</option>
              <option value="Bracelet">Bracelet</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              aria-label="Filter by material"
              className={selectClass}
            >
              <option value="all">All materials</option>
              <option value="Gold">Gold</option>
              <option value="Platinum">Platinum</option>
              <option value="Silver">Silver</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              aria-label="Filter by brand"
              className={selectClass}
            >
              <option value="all">All brands</option>
              <option value="Crown Heritage">Crown Heritage</option>
              <option value="Royal Atelier">Royal Atelier</option>
              <option value="Sovereign">Sovereign</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              aria-label="Filter by price"
              className={selectClass}
            >
              <option value="all">Any price</option>
              <option value="under500">Under $500</option>
              <option value="500to1500">$500 – $1,500</option>
              <option value="over1500">Over $1,500</option>
            </select>
          </div>
        </div>

        {/* Product grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No jewelry items match your current filters.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <Cards
                key={product.id}
                product={product}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={toggleFavorite}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
