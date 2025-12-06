"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "../../../../lib/api-client";

export default function BuyerDetailPage() {
  const { id } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["buyer", id],
    queryFn: async () => {
      const res = await api.get(`/buyers/${id}`);
      return res.data.data;
    },
    enabled: Boolean(id)
  });

  if (isLoading || !data) return <div>Loading...</div>;
  const { buyer, stats, recentTenders } = data;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{buyer.name}</h1>
      <div className="bg-white rounded shadow p-4">
        <div className="text-sm text-gray-700">Code: {buyer.code}</div>
        <div className="text-sm text-gray-700">Department: {buyer.department}</div>
        <div className="text-sm text-gray-700">State: {buyer.state}</div>
      </div>

      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          {stats.map((s: any) => (
            <div key={s.id} className="border rounded p-2">
              <div className="text-gray-500">{s.year}</div>
              <div>Total tenders: {s.totalTenders}</div>
              <div>Total value: {s.totalValue || "N/A"}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Recent Tenders</h3>
        <div className="space-y-2 text-sm">
          {recentTenders.map((t: any) => (
            <div key={t.id} className="border rounded p-2">
              <div className="font-semibold">{t.title}</div>
              <div className="text-gray-600">{t.categoryName}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

