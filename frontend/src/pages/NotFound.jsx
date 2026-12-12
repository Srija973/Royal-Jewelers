import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <section className="py-20 text-center">
      <Container>
        <p className="text-xs font-semibold tracking-wider text-[#c29934] uppercase">
          404
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-[#1a154b]">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          The page you are looking for does not exist.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button as={Link} to="/" variant="gold">
            Go Home
          </Button>
          <Button as={Link} to="/dashboard" variant="outline">
            Open Shop Dashboard
          </Button>
        </div>
      </Container>
    </section>
  );
}
