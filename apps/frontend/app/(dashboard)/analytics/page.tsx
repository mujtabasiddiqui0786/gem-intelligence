"use client";

import { useQuery } from "@tanstack/react-query";
import api from "../../../lib/api-client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function AnalyticsPage() {
  const { data } = useQuery({
    queryKey: ["analytics-overview"],
    queryFn: async () => {
      const res = await api.get("/org/orders/analytics/overview").catch(() => ({
        data: { data: { totalOrders: 0, totalOrderValue: 0, ongoing: 0, completedOrders: 0, avgOrderValue: 0, last12MonthsOrderSeries: [] } }
      }));
      return res.data.data;
    }
  });

  const chartData = data?.last12MonthsOrderSeries || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded shadow p-4">
          <div className="text-sm text-gray-500">Total Orders</div>
          <div className="text-2xl font-semibold">{data?.totalOrders ?? "-"}</div>
        </div>
        <div className="bg-white rounded shadow p-4">
          <div className="text-sm text-gray-500">Completed</div>
          <div className="text-2xl font-semibold">{data?.completedOrders ?? "-"}</div>
        </div>
        <div className="bg-white rounded shadow p-4">
          <div className="text-sm text-gray-500">Total Value</div>
          <div className="text-2xl font-semibold">{data?.totalOrderValue ?? "-"}</div>
        </div>
        <div className="bg-white rounded shadow p-4">
          <div className="text-sm text-gray-500">Avg Order Value</div>
          <div className="text-2xl font-semibold">{data?.avgOrderValue ?? "-"}</div>
        </div>
      </div>

      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Orders Trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="totalValue" stroke="#2563eb" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

