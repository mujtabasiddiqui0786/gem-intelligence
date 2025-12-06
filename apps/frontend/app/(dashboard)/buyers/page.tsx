"use client";

import { useQuery } from "@tanstack/react-query";
import api from "../../../lib/api-client";
import Link from "next/link";

export default function BuyersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["buyers"],
    queryFn: async () => {
      const res = await api.get("/buyers");
      return res.data.data;
    }
  });

  const items = data?.items || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Buyers</h1>
      {isLoading && <div>Loading...</div>}
      <div className="grid gap-3">
        {items.map((b: any) => (
          <div key={b.id} className="bg-white rounded shadow p-3 flex justify-between">
            <div>
              <div className="font-semibold">{b.name}</div>
              <div className="text-sm text-gray-600">{b.department}</div>
            </div>
            <Link className="text-blue-600 text-sm" href={`/buyers/${b.id}`}>
              View
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

