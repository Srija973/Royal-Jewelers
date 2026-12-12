import { Link } from "react-router-dom";

export default function AuthCard({
  title,
  subtitle = null,
  activeTab = "login",
  showTabs = true,
  children,
  footer = null,
}) {
  return (
    <div className="flex min-h-[calc(100vh-120px)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px] rounded-2xl border border-slate-200/90 bg-white px-7 py-8 shadow-xs sm:px-9">
        <h1 className="text-center font-serif text-3xl font-bold tracking-tight text-[#1a154b]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-center text-xs text-slate-500">
            {subtitle}
          </p>
        )}

        {showTabs && (
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Link
              to="/login"
              className={`flex min-h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "login"
                  ? "bg-[#1a154b] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className={`flex min-h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "register"
                  ? "bg-[#1a154b] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              Register
            </Link>
          </div>
        )}

        <div className="mt-6">{children}</div>

        {footer && (
          <div className="mt-6 border-t border-slate-200 pt-5 text-center">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
