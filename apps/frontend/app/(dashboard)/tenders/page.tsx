"use client";

import { useQuery } from "@tanstack/react-query";
import api from "../../../lib/api-client";
import Link from "next/link";
import { useState } from "react";
import { TenderDecision } from "@gem/shared";

const closingInLabel = (date?: string | null) => {
  if (!date) return "TBD";
  const diff = new Date(date).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return days > 0 ? `${days} day${days === 1 ? "" : "s"}` : "Closed";
};

export default function TendersPage() {
  const [filters, setFilters] = useState({ q: "", location: "", categoryCode: "", buyerId: "", minValue: "", maxValue: "", status: "" });
  const { data, refetch, isLoading } = useQuery({
    queryKey: ["tenders", filters],
    queryFn: async () => {
      const res = await api.get("/tenders", { params: { ...filters, limit: 20 } });
      return res.data.data;
    }
  });

  const items = data?.items || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Tenders</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input className="border rounded p-2" placeholder="Search" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <input className="border rounded p-2" placeholder="Location" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
        <input className="border rounded p-2" placeholder="Category code" value={filters.categoryCode} onChange={(e) => setFilters({ ...filters, categoryCode: e.target.value })} />
        <input className="border rounded p-2" placeholder="Buyer ID" value={filters.buyerId} onChange={(e) => setFilters({ ...filters, buyerId: e.target.value })} />
        <input className="border rounded p-2" type="number" placeholder="Min value" value={filters.minValue} onChange={(e) => setFilters({ ...filters, minValue: e.target.value })} />
        <input className="border rounded p-2" type="number" placeholder="Max value" value={filters.maxValue} onChange={(e) => setFilters({ ...filters, maxValue: e.target.value })} />
        <input className="border rounded p-2" placeholder="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} />
        <button className="bg-blue-600 text-white rounded p-2" onClick={() => refetch()}>
          Apply
        </button>
      </div>
      {isLoading && <div>Loading...</div>}
      <div className="grid gap-3">
        {items.map((t: any) => (
          <div key={t.id} className="bg-white rounded shadow p-3">
            <div className="flex justify-between gap-3">
              <div>
                <div className="font-semibold">{t.title}</div>
                <div className="text-sm text-gray-600">{t.department || t.buyerOrgName}</div>
                <div className="text-xs text-gray-500">Category: {t.categoryCode}</div>
                {t.aiSummary && <div className="text-xs text-gray-500 mt-1 line-clamp-2">{t.aiSummary}</div>}
              </div>
              <div className="text-right text-sm text-gray-500">
                <div>Value: {t.estimatedValue || "N/A"}</div>
                <div>Closing: {closingInLabel(t.bidEndDate)}</div>
                {t.orgScore && (
                  <div className="mt-1 inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                    Suitability {t.orgScore.suitabilityScore}
                  </div>
                )}
              </div>
            </div>
            <Link className="text-blue-600 text-sm mt-2 inline-block" href={`/tenders/${t.id}`}>
              View details
            </Link>
          </div>
        ))}
        {items.length === 0 && !isLoading && <div className="text-sm text-gray-500">No tenders found.</div>}
      </div>
    </div>
  );
}

