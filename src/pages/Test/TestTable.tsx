import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import { TestDataProvider, useTestData, type ProjectRow } from "../../context/TestContext";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../components/ui/table";
import Badge from "../../components/ui/badge/Badge";

type SortKey = keyof Pick<
  ProjectRow,
  "id" | "domain" | "userName" | "userEmail" | "createdAt" | "dnsVerified" | "txtVerified"
>;

type FilterState = {
  domain: string;
  userName: string;
  userEmail: string;
  dnsVerified?: boolean;
  txtVerified?: boolean;
};

const EMPTY_FILTERS: FilterState = { domain: "", userName: "", userEmail: "" };

function Toolbar({
  filters,
  onApply,
  onReset,
}: {
  filters: FilterState;
  onApply: (draft: FilterState) => void;
  onReset: () => void;
}) {
  const [draft, setDraft] = useState<FilterState>(filters);
  useEffect(() => setDraft(filters), [filters]);

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <details className="group">
        <summary className="cursor-pointer rounded-md border border-gray-200 bg-white px-3 py-2 text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300">
          Filter
        </summary>
        <div className="mt-2 w-[min(100%,28rem)] space-y-3 rounded-md border border-gray-200 bg-white p-4 shadow dark:border-white/10 dark:bg-white/[0.03]">
          <Filters filters={draft} setFilters={setDraft} />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              onClick={() => {
                setDraft(filters);
                onReset();
              }}
              className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-white/15"
            >
              Reset
            </button>
            <button
              onClick={() => onApply(draft)}
              className="rounded bg-brand-600 px-3 py-1.5 text-sm text-white hover:bg-brand-700"
            >
              Apply
            </button>
          </div>
        </div>
      </details>
    </div>
  );
}

function Filters({
  filters,
  setFilters,
}: {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <input
        placeholder="Search domain"
        value={filters.domain}
        onChange={(e) => setFilters((f) => ({ ...f, domain: e.target.value }))}
        className="rounded border border-gray-300 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-transparent"
      />
      <input
        placeholder="User name"
        value={filters.userName}
        onChange={(e) => setFilters((f) => ({ ...f, userName: e.target.value }))}
        className="rounded border border-gray-300 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-transparent"
      />
      <input
        placeholder="User email"
        value={filters.userEmail}
        onChange={(e) => setFilters((f) => ({ ...f, userEmail: e.target.value }))}
        className="rounded border border-gray-300 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-transparent"
      />
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.dnsVerified === true}
            onChange={(e) =>
              setFilters((f) => ({ ...f, dnsVerified: e.target.checked ? true : undefined }))
            }
          />
          DNS verified
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.dnsVerified === false}
            onChange={(e) =>
              setFilters((f) => ({ ...f, dnsVerified: e.target.checked ? false : undefined }))
            }
          />
          DNS not verified
        </label>
      </div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.txtVerified === true}
            onChange={(e) =>
              setFilters((f) => ({ ...f, txtVerified: e.target.checked ? true : undefined }))
            }
          />
          TXT verified
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.txtVerified === false}
            onChange={(e) =>
              setFilters((f) => ({ ...f, txtVerified: e.target.checked ? false : undefined }))
            }
          />
          TXT not verified
        </label>
      </div>
    </div>
  );
}

function DataTable({ title }: { title: string }) {
  const { projects } = useTestData();
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const search = (value: string, q: string) =>
      value.toLowerCase().includes(q.trim().toLowerCase());
    return projects
      .filter((p) => (filters.domain ? search(p.domain, filters.domain) : true))
      .filter((p) => (filters.userName ? search(p.userName, filters.userName) : true))
      .filter((p) => (filters.userEmail ? search(p.userEmail, filters.userEmail) : true))
      .filter((p) =>
        typeof filters.dnsVerified === "boolean" ? p.dnsVerified === filters.dnsVerified : true
      )
      .filter((p) =>
        typeof filters.txtVerified === "boolean" ? p.txtVerified === filters.txtVerified : true
      );
  }, [projects, filters]);

  const sorted = useMemo(() => {
    const rows = [...filtered];
    rows.sort((a: ProjectRow, b: ProjectRow) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === bVal) return 0;
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      return sortDir === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });
    return rows;
  }, [filtered, sortKey, sortDir]);

  const requestSort = (key: SortKey) => {
    setSortKey((prev) => (prev === key ? prev : key));
    setSortDir((prev) => (sortKey === key ? (prev === "asc" ? "desc" : "asc") : "asc"));
  };

  return (
    <>
      <PageMeta title={title} description={title} />
      <div className="mb-2 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-white/15 dark:bg-white/[0.03]"
        >
          ← Back
        </button>
        <PageBreadcrumb pageTitle={title} />
      </div>
      <Toolbar
        filters={filters}
        onApply={(draft) => setFilters(draft)}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />
      <ComponentCard title={title + " Table"}>
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
          <div className="max-w-full overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
                      <span>No</span>
                      <button
                        aria-label="Sort by No"
                        onClick={() => requestSort("id")}
                        className="rounded border border-gray-300 px-1 text-xs hover:bg-gray-50 dark:border-white/15"
                      >
                        {sortKey === "id" ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
                      <span>Domain</span>
                      <button
                        aria-label="Sort by Domain"
                        onClick={() => requestSort("domain")}
                        className="rounded border border-gray-300 px-1 text-xs hover:bg-gray-50 dark:border-white/15"
                      >
                        {sortKey === "domain" ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
                      <span>User</span>
                      <button
                        aria-label="Sort by User"
                        onClick={() => requestSort("userName")}
                        className="rounded border border-gray-300 px-1 text-xs hover:bg-gray-50 dark:border-white/15"
                      >
                        {sortKey === "userName" ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
                      <span>User Email</span>
                      <button
                        aria-label="Sort by User Email"
                        onClick={() => requestSort("userEmail")}
                        className="rounded border border-gray-300 px-1 text-xs hover:bg-gray-50 dark:border-white/15"
                      >
                        {sortKey === "userEmail" ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
                      <span>Created At</span>
                      <button
                        aria-label="Sort by Created At"
                        onClick={() => requestSort("createdAt")}
                        className="rounded border border-gray-300 px-1 text-xs hover:bg-gray-50 dark:border-white/15"
                      >
                        {sortKey === "createdAt" ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
                      <span>DNS verified</span>
                      <button
                        aria-label="Sort by DNS verified"
                        onClick={() => requestSort("dnsVerified")}
                        className="rounded border border-gray-300 px-1 text-xs hover:bg-gray-50 dark:border-white/15"
                      >
                        {sortKey === "dnsVerified" ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-500 dark:text-gray-400">
                      <span>TXT verified</span>
                      <button
                        aria-label="Sort by TXT verified"
                        onClick={() => requestSort("txtVerified")}
                        className="rounded border border-gray-300 px-1 text-xs hover:bg-gray-50 dark:border-white/15"
                      >
                        {sortKey === "txtVerified" ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {sorted.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="px-5 py-3 text-start">{row.id}</TableCell>
                    <TableCell className="px-5 py-3 text-start text-gray-700 dark:text-gray-300">
                      {row.domain}
                    </TableCell>
                    <TableCell className="px-5 py-3 text-start text-gray-700 dark:text-gray-300">
                      {row.userName}
                    </TableCell>
                    <TableCell className="px-5 py-3 text-start text-gray-700 dark:text-gray-300">
                      {row.userEmail}
                    </TableCell>
                    <TableCell className="px-5 py-3 text-start text-gray-700 dark:text-gray-300">
                      {row.createdAt}
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <Badge size="sm" color={row.dnsVerified ? "success" : "error"}>
                        {row.dnsVerified ? "Yes" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <Badge size="sm" color={row.txtVerified ? "success" : "error"}>
                        {row.txtVerified ? "Yes" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <div className="flex flex-wrap gap-2">
                        {row.actions.map((a, i) => (
                          <button
                            key={i}
                            className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50 dark:border-white/15"
                            onClick={() => {}}
                          >
                            {a}
                          </button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </ComponentCard>
    </>
  );
}

export default function CodeDesignTable({ title }: { title: string }) {
  return (
    <TestDataProvider>
      <DataTable title={title} />
    </TestDataProvider>
  );
}

