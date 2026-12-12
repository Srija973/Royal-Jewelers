import Container from "../layout/Container";

export default function Hero() {
  return (
    <section className="pt-6 pb-5">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#1a154b] px-7 py-8 text-white shadow-sm sm:flex-row sm:items-center sm:px-10 sm:py-10">
          <div className="max-w-xl">
            <h1 className="font-serif text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              Jewelry worth keeping in the family
            </h1>
            <p className="mt-2.5 text-sm text-slate-200/90 sm:text-base">
              Gold, silver and platinum. Free insured delivery on every order.
            </p>
          </div>

          <div className="shrink-0 self-center sm:self-auto" aria-hidden="true">
            <svg className="h-24 w-24 sm:h-28 sm:w-28" viewBox="0 0 100 100" fill="none">
              <circle
                cx="50"
                cy="60"
                r="24"
                stroke="#caa03b"
                strokeWidth="9"
              />
              <polygon
                points="50,14 66,28 50,42 34,28"
                fill="#c2f0f7"
              />
            </svg>
          </div>
        </div>
      </Container>
    </section>
  );
}
