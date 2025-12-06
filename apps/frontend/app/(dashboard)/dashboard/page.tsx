"use client";

import { useQuery } from "@tanstack/react-query";
import api from "../../../lib/api-client";

const KpiCard = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-white shadow rounded p-4">
    <div className="text-sm text-gray-500">{label}</div>
    <div className="text-2xl font-semibold mt-2">{value}</div>
  </div>
);

export default function DashboardPage() {
  const { data } = useQuery({
    queryKey: ["recommended-tenders"],
    queryFn: async () => {
      const res = await api.get("/tenders", { params: { limit: 5 } });
      return res.data.data.items || [];
    }
  });

  const tenders = data || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Tenders matched" value="24" />
        <KpiCard label="Tenders bidded" value="8" />
        <KpiCard label="Win rate" value="32%" />
        <KpiCard label="Orders value" value="₹1.2Cr" />
      </div>

      <div className="bg-white shadow rounded p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">New Recommended Tenders</h2>
        </div>
        <div className="space-y-3">
          {tenders.map((t: any) => (
            <div key={t.id} className="border rounded p-3">
              <div className="font-semibold">{t.title}</div>
              <div className="text-sm text-gray-600">{t.department}</div>
              <div className="text-sm text-gray-500">
                Value: {t.estimatedValue || "N/A"} | Closing: {t.bidEndDate ? new Date(t.bidEndDate).toLocaleDateString() : "TBD"}
              </div>
            </div>
          ))}
          {tenders.length === 0 && <div className="text-sm text-gray-500">No recommendations yet.</div>}
        </div>
      </div>
    </div>
  );
}

