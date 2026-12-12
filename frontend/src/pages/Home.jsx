import { useOutletContext } from "react-router-dom";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";

export default function Home() {
  const { onAddToCart } = useOutletContext() ?? {};

  return (
    <>
      <Hero />
      <Features onAddToCart={onAddToCart} />
    </>
  );
}
