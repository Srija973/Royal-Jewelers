import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import { JewelryIllustration } from "../components/ui/Cards";
import { useAuth } from "../hooks/useAuth";

const collections = [
  {
    name: "Rings",
    type: "Ring",
    subtitle: "Solitaires & Ruby Bands",
    variant: "ring",
    metalColor: "#caa03b",
    gemColor: "#c2f0f7",
  },
  {
    name: "Necklaces",
    type: "Necklace",
    subtitle: "Pendants & Pearl Strands",
    variant: "necklace",
    metalColor: "#caa03b",
    gemColor: "#1d4ed8",
  },
  {
    name: "Earrings",
    type: "Earrings",
    subtitle: "Drops & Crystal Studs",
    variant: "earrings",
    metalColor: "#c4c7d4",
    gemColor: "#159a5b",
  },
  {
    name: "Bracelets",
    type: "Bracelet",
    subtitle: "Tennis & Charm Links",
    variant: "bracelet",
    metalColor: "#e6e7ef",
    gemColor: "#b81d33",
  },
];

const pillars = [
  {
    step: "01",
    title: "Curated Precious Metals",
    description:
      "Every piece is crafted in 18k gold, sterling silver, or platinum for lasting radiance.",
  },
  {
    step: "02",
    title: "Free Insured Delivery",
    description:
      "Every online order includes complimentary insured shipping straight to your doorstep.",
  },
  {
    step: "03",
    title: "Seamless Online Orders",
    description:
      "Save favorites, manage your shopping cart, and track order progress from Pending to Delivered.",
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      {/* Editorial Landing Hero */}
      <section className="relative overflow-hidden bg-[#1a154b] py-16 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#c29934]/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-white/5 blur-2xl"
        />

        <Container className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-[#c29934]/40 bg-[#c29934]/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#e6c770]">
              Royal Jewelers &middot; Fine Jewelry &amp; Accessories
            </span>

            <h1 className="mt-5 font-serif text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Heirloom elegance,{" "}
              <span className="text-[#d4ad4a]">crafted to endure.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-base">
              Discover handpicked gold, silver, and platinum pieces designed for
              everyday grace and unforgettable celebrations. Browse our live
              storefront dashboard and order online with confidence.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                as={Link}
                to="/dashboard"
                variant="gold"
                className="min-h-11 px-6 sm:min-w-44"
              >
                Explore Shop Dashboard
              </Button>
              {user ? (
                <Button
                  as={Link}
                  to="/orders"
                  variant="ghost"
                  className="min-h-11 border border-white/25 text-white hover:bg-white/10"
                >
                  View My Orders
                </Button>
              ) : (
                <Button
                  as={Link}
                  to="/register"
                  variant="ghost"
                  className="min-h-11 border border-white/25 text-white hover:bg-white/10"
                >
                  Create Free Account
                </Button>
              )}
            </div>
          </div>

          {/* Showcase Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-xs">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#e6c770] uppercase">
                    Featured Piece
                  </p>
                  <p className="mt-0.5 font-serif text-xl font-bold text-white">
                    Crown Solitaire Ring
                  </p>
                </div>
                <span className="rounded-full bg-[#c29934] px-3 py-1 text-xs font-bold text-white">
                  $1,850
                </span>
              </div>

              <div className="my-6 flex items-center justify-center rounded-2xl bg-[#ededf8]/10 py-8">
                <JewelryIllustration
                  variant="ring"
                  metalColor="#d4ad4a"
                  gemColor="#c2f0f7"
                  className="h-32 w-32"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-200">
                <span>18k Gold &middot; Free Insured Delivery</span>
                <Link
                  to="/dashboard"
                  className="font-semibold text-[#e6c770] hover:underline"
                >
                  Shop Collection &rarr;
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Signature Collections */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-[#c29934] uppercase">
              Signature Collections
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#1a154b] sm:text-4xl">
              Explore by category
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Select a category to jump straight into our live jewelry catalog.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((item) => (
              <Link
                key={item.name}
                to={`/dashboard?type=${encodeURIComponent(item.type)}`}
                className="group flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-5 text-center shadow-2xs transition-all hover:border-[#c29934]/60 hover:shadow-md"
              >
                <div className="flex h-32 w-full items-center justify-center rounded-xl bg-[#ededf8] transition-colors group-hover:bg-[#e5e6f6]">
                  <JewelryIllustration
                    variant={item.variant}
                    metalColor={item.metalColor}
                    gemColor={item.gemColor}
                  />
                </div>
                <h3 className="mt-4 font-serif text-lg font-bold text-[#1a154b]">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Craftsmanship & Experience */}
      <section className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-[#c29934] uppercase">
              The Royal Promise
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#1a154b] sm:text-4xl">
              Simple, secure online jewelry shopping
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.step}
                className="rounded-2xl border border-slate-200/90 bg-[#f6f6fb] p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a154b] text-xs font-bold text-[#e6c770]">
                  {pillar.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#1a154b]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Bottom CTA */}
      <section className="py-16">
        <Container>
          <div className="rounded-3xl bg-[#1a154b] px-6 py-12 text-center text-white sm:px-12">
            <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              Jewelry worth keeping in the family
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-slate-200/90 sm:text-base">
              Enter the Royal Jewelers shop dashboard to filter by metal, brand,
              and price, or sign in to manage your cart and orders.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button as={Link} to="/dashboard" variant="gold" className="min-h-11 px-6">
                Open Shop Dashboard
              </Button>
              <Button
                as={Link}
                to="/login"
                variant="ghost"
                className="min-h-11 border border-white/25 text-white hover:bg-white/10"
              >
                Sign in
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
