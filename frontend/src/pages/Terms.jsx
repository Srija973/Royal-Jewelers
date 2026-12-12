import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

const sections = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    body: "By accessing or using Royal Jewelers, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our website or services.",
  },
  {
    id: "accounts",
    title: "2. Customer Accounts and Security",
    body: "You are responsible for providing accurate account information and safeguarding your login credentials. Notify us promptly if you suspect unauthorized access to your Royal Jewelers account.",
  },
  {
    id: "orders",
    title: "3. Products, Pricing, and Orders",
    body: "We strive to display accurate jewelry descriptions, sizing, pricing, and stock availability. Submitting an order confirms your request to purchase the selected items subject to stock confirmation.",
  },
  {
    id: "privacy",
    title: "4. Privacy and Customer Information",
    body: "We collect only the customer details required to manage your account, shopping cart, and order deliveries. Personal data is handled securely and is not sold to third parties.",
  },
  {
    id: "availability",
    title: "5. Service Availability and Updates",
    body: "We work to keep Royal Jewelers accessible across desktop, tablet, and mobile devices. Occasional maintenance or catalog updates may occur from time to time.",
  },
  {
    id: "termination",
    title: "6. Account Suspension and Termination",
    body: "You may stop using Royal Jewelers at any time. We reserve the right to suspend or terminate accounts that violate these terms, compromise platform security, or misuse the ordering system.",
  },
  {
    id: "liability",
    title: "7. Limitation of Liability",
    body: "Royal Jewelers is provided on an as-available basis. To the extent permitted by applicable law, Royal Jewelers and its contributors are not liable for indirect, incidental, or consequential damages arising from your use of the store.",
  },
  {
    id: "changes",
    title: "8. Changes to These Terms",
    body: "We may update these Terms and Conditions periodically. Continued use of Royal Jewelers after updates take effect constitutes your acceptance of the revised terms.",
  },
];

export default function Terms() {
  return (
    <>
      <section className="border-b border-slate-200/80 bg-linear-to-b from-brand-50/70 via-white to-white py-12 sm:py-16">
        <Container className="max-w-4xl">
          <span className="inline-flex items-center rounded-full border border-brand-100 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
            Legal &amp; Terms
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Please read these terms carefully before creating a Royal Jewelers
            account or placing an online order.
          </p>
          <p className="mt-4 text-xs font-medium text-slate-500">
            Last updated: December 12, 2026
          </p>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="max-w-4xl">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Quick navigation */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  On this page
                </h2>
                <nav className="mt-3 flex flex-col gap-2">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="text-xs font-medium text-slate-600 transition-colors hover:text-brand-600"
                    >
                      {section.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Terms content */}
            <div className="lg:col-span-8">
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-6 py-2 shadow-2xs sm:px-8">
                {sections.map((section) => (
                  <article
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 py-6"
                  >
                    <h2 className="text-base font-bold text-slate-900">
                      {section.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {section.body}
                    </p>
                  </article>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Ready to continue?
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Return to registration or explore the Royal Jewelers home
                    page.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Button as={Link} to="/register">
                    Back to Sign Up
                  </Button>
                  <Button as={Link} to="/" variant="outline">
                    Back to Home
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
