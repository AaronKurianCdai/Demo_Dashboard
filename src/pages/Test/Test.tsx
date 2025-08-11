import { Link } from "react-router";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { TestDataProvider, useTestData } from "../../context/TestContext";

function Cards() {
  const { projects } = useTestData();
  const total = projects.length;

  const cards = [
    { label: "Current Users", path: "/codedesign/current-users" },
    { label: "Total Users", path: "/codedesign/total-users" },
    { label: "Active Users", path: "/codedesign/active-users" },
    { label: "Paid Users", path: "/codedesign/paid-users" },
  ];

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Link
          key={card.label}
          to={card.path}
          className="block rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow dark:border-white/10 dark:bg-white/[0.03]"
        >
          <div className="text-gray-500 text-theme-xs dark:text-gray-400">
            {card.label}
          </div>
          <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
            {total}
          </div>
          <div className="mt-4 text-brand-600 text-theme-sm">View details →</div>
        </Link>
      ))}
    </div>
  );
}

export default function CodeDesign() {
  return (
    <TestDataProvider>
      <PageMeta title="CodeDesign" description="CodeDesign overview cards" />
      <PageBreadcrumb pageTitle="CodeDesign" />
      <Cards />
    </TestDataProvider>
  );
}

