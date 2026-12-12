import { HeartIcon } from "../ui/Icons";

const METAL_COLORS = {
  Gold: "#caa03b",
  Platinum: "#e2e4ef",
  Silver: "#c4c7d4",
};

const DEFAULT_GEM_BY_TYPE = {
  Ring: "#c2f0f7",
  Necklace: "#1d4ed8",
  Earrings: "#159a5b",
  Bracelet: "#c2f0f7",
};

export function JewelryIllustration({
  variant = "ring",
  metalColor = "#caa03b",
  gemColor = "#c2f0f7",
  className = "h-24 w-24",
}) {
  if (variant === "ring") {
    return (
      <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="58" r="20" stroke={metalColor} strokeWidth="7.5" />
        <polygon points="50,20 62,32 50,44 38,32" fill={gemColor} />
      </svg>
    );
  }

  if (variant === "necklace") {
    return (
      <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <path
          d="M22 22 C30 60, 70 60, 78 22"
          stroke={metalColor}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <polygon points="50,58 59,71 50,84 41,71" fill={gemColor} />
      </svg>
    );
  }

  if (variant === "earrings") {
    return (
      <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <line
          x1="34"
          y1="20"
          x2="34"
          y2="34"
          stroke={metalColor}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <polygon points="34,36 42,54 34,72 26,54" fill={gemColor} />
        <line
          x1="66"
          y1="20"
          x2="66"
          y2="34"
          stroke={metalColor}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <polygon points="66,36 74,54 66,72 58,54" fill={gemColor} />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <ellipse
        cx="50"
        cy="50"
        rx="26"
        ry="21"
        stroke={metalColor}
        strokeWidth="6.5"
      />
      <circle cx="31" cy="64" r="4" fill={gemColor} />
      <circle cx="40" cy="69" r="4" fill={gemColor} />
      <circle cx="50" cy="71" r="4" fill={gemColor} />
      <circle cx="60" cy="69" r="4" fill={gemColor} />
      <circle cx="69" cy="64" r="4" fill={gemColor} />
    </svg>
  );
}

export default function Cards({
  product,
  isFavorite = false,
  onToggleFavorite,
  onAddToCart,
  adding = false,
}) {
  const typeLabel = product.category_name || product.type || "Jewelry";
  const materialLabel = product.material || "Gold";
  const variant =
    product.variant || typeLabel.toLowerCase().replace(/s$/, "") || "ring";
  const metalColor =
    product.metalColor || METAL_COLORS[materialLabel] || "#caa03b";
  const gemColor =
    product.gemColor || DEFAULT_GEM_BY_TYPE[typeLabel] || "#c2f0f7";
  const outOfStock = typeof product.stock === "number" && product.stock <= 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition-shadow hover:shadow-md">
      <div className="relative flex h-36 items-center justify-center rounded-xl bg-[#ededf8]">
        <button
          type="button"
          onClick={() => onToggleFavorite?.(product.id)}
          aria-label={
            isFavorite
              ? `Remove ${product.name} from favorites`
              : `Save ${product.name} to favorites`
          }
          className="absolute top-2.5 right-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white shadow-2xs transition-colors hover:border-slate-300"
        >
          <HeartIcon filled={isFavorite} />
        </button>

        <JewelryIllustration
          variant={variant}
          metalColor={metalColor}
          gemColor={gemColor}
        />
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between px-0.5">
        <div>
          <h2 className="text-sm font-bold text-[#1a154b]">{product.name}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {materialLabel} &middot; {typeLabel}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-base font-bold text-[#c29934]">
            ${Number(product.price).toLocaleString()}
          </span>
          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={() => onAddToCart?.(product)}
            className="cursor-pointer rounded-lg bg-[#1a154b] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#130f38] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {outOfStock ? "Out of stock" : adding ? "Adding..." : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
