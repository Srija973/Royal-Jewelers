import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Hero from "../components/landing/Hero";
import Container from "../components/layout/Container";
import Cards from "../components/ui/Cards";
import Alert from "../components/ui/Alert";
import { fetchProducts } from "../api/store";
import { useAuth } from "../hooks/useAuth";

const FALLBACK_CATALOG = [
  {
    id: 1,
    name: "Crown Solitaire Ring",
    material: "Gold",
    category_name: "Ring",
    brand: "Crown Heritage",
    price: 1850,
    stock: 15,
    variant: "ring",
    metalColor: "#caa03b",
    gemColor: "#c2f0f7",
  },
  {
    id: 2,
    name: "Empress Ruby Ring",
    material: "Platinum",
    category_name: "Ring",
    brand: "Royal Atelier",
    price: 3200,
    stock: 8,
    variant: "ring",
    metalColor: "#e6e7ef",
    gemColor: "#b81d33",
  },
  {
    id: 3,
    name: "Sovereign Pendant",
    material: "Gold",
    category_name: "Necklace",
    brand: "Sovereign",
    price: 1240,
    stock: 12,
    variant: "necklace",
    metalColor: "#caa03b",
    gemColor: "#1d4ed8",
  },
  {
    id: 4,
    name: "Duchess Pearl Necklace",
    material: "Silver",
    category_name: "Necklace",
    brand: "Crown Heritage",
    price: 690,
    stock: 20,
    variant: "necklace",
    metalColor: "#c4c7d4",
    gemColor: "#f7f3e3",
  },
  {
    id: 5,
    name: "Regal Drop Earrings",
    material: "Gold",
    category_name: "Earrings",
    brand: "Royal Atelier",
    price: 980,
    stock: 14,
    variant: "earrings",
    metalColor: "#caa03b",
    gemColor: "#159a5b",
  },
  {
    id: 6,
    name: "Starlight Studs",
    material: "Silver",
    category_name: "Earrings",
    brand: "Sovereign",
    price: 240,
    stock: 30,
    variant: "earrings",
    metalColor: "#c4c7d4",
    gemColor: "#bfe8f4",
  },
  {
    id: 7,
    name: "Monarch Tennis Bracelet",
    material: "Platinum",
    category_name: "Bracelet",
    brand: "Royal Atelier",
    price: 4100,
    stock: 6,
    variant: "bracelet",
    metalColor: "#e6e7ef",
    gemColor: "#c2f0f7",
  },
  {
    id: 8,
    name: "Garnet Charm Bracelet",
    material: "Silver",
    category_name: "Bracelet",
    brand: "Crown Heritage",
    price: 320,
    stock: 22,
    variant: "bracelet",
    metalColor: "#c4c7d4",
    gemColor: "#b81d33",
  },
];

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const { addToCart } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [search, setSearch] = useState("");
  const [type, setType] = useState(searchParams.get("type") || "all");
  const [material, setMaterial] = useState("all");
  const [brand, setBrand] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [favorites, setFavorites] = useState([]);
  const [addingId, setAddingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "success", text: "" });

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((data) => {
        if (!active) return;
        const rows = Array.isArray(data?.products) ? data.products : [];
        if (rows.length > 0) {
          setProducts(rows);
          setUsingFallback(false);
        } else {
          setProducts(FALLBACK_CATALOG);
          setUsingFallback(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setProducts(FALLBACK_CATALOG);
        setUsingFallback(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function toggleFavorite(productId) {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }

  async function handleAddToCart(product) {
    setFeedback({ type: "success", text: "" });
    setAddingId(product.id);
    try {
      await addToCart(product, 1, "");
      setFeedback({
        type: "success",
        text: `Added "${product.name}" to your shopping cart.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not add item to cart.",
      });
    } finally {
      setAddingId(null);
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const q = search.trim().toLowerCase();
      const itemType = item.category_name || item.type || "";
      const itemMaterial = item.material || "";
      const itemBrand = item.brand || "";

      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !itemBrand.toLowerCase().includes(q) &&
        !itemMaterial.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (type !== "all" && itemType.toLowerCase() !== type.toLowerCase()) {
        return false;
      }
      if (
        material !== "all" &&
        itemMaterial.toLowerCase() !== material.toLowerCase()
      ) {
        return false;
      }
      if (brand !== "all" && itemBrand.toLowerCase() !== brand.toLowerCase()) {
        return false;
      }
      if (priceRange === "under500" && item.price >= 500) return false;
      if (
        priceRange === "500to1500" &&
        (item.price < 500 || item.price > 1500)
      ) {
        return false;
      }
      if (priceRange === "over1500" && item.price <= 1500) return false;
      return true;
    });
  }, [products, search, type, material, brand, priceRange]);

  const selectClass =
    "min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-[#1a154b] focus:border-[#1a154b] focus:outline-none";

  return (
    <>
      <Hero />

      <section className="pb-12">
        <Container>
          {feedback.text && (
            <div className="mb-4">
              <Alert type={feedback.type}>{feedback.text}</Alert>
            </div>
          )}

          {usingFallback && !loading && (
            <p className="mb-3 text-xs text-slate-500">
              Showing catalog preview (start the backend and run{" "}
              <code className="rounded bg-slate-200/70 px-1 py-0.5">
                npm run seed
              </code>{" "}
              to load live PostgreSQL inventory).
            </p>
          )}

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
          {loading ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading Royal Jewelers collection...
            </div>
          ) : filteredProducts.length === 0 ? (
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
                  onAddToCart={handleAddToCart}
                  adding={addingId === product.id}
                />
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
