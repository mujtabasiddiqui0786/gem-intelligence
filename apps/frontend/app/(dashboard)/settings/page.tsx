"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../../lib/api-client";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["alerts-config"],
    queryFn: async () => {
      const res = await api.get("/alerts/config");
      return res.data.data;
    }
  });

  const { data: notifications } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.get("/notifications");
      return res.data.data || [];
    }
  });

  const [emailChannel, setEmailChannel] = useState(true);
  const [whatsappChannel, setWhatsappChannel] = useState(false);
  const [newTender, setNewTender] = useState(true);
  const [closingSoon, setClosingSoon] = useState(true);
  const [paymentOverdue, setPaymentOverdue] = useState(true);

  const mutation = useMutation({
    mutationFn: async () =>
      api.put("/alerts/config", {
        channels: { email: emailChannel, whatsapp: whatsappChannel },
        events: { newTender, closingSoon, paymentOverdue }
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts-config"] })
  });

  if (isLoading) return <div>Loading...</div>;

  useEffect(() => {
    if (data?.channels) {
      setEmailChannel(Boolean(data.channels.email));
      setWhatsappChannel(Boolean(data.channels.whatsapp));
    }
    if (data?.events) {
      setNewTender(Boolean(data.events.newTender));
      setClosingSoon(Boolean(data.events.closingSoon));
      setPaymentOverdue(Boolean(data.events.paymentOverdue));
    }
  }, [data]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Alert Settings</h1>
      <div className="bg-white rounded shadow p-4 space-y-3">
        <div className="font-semibold">Channels</div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={emailChannel} onChange={(e) => setEmailChannel(e.target.checked)} /> Email
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={whatsappChannel} onChange={(e) => setWhatsappChannel(e.target.checked)} /> WhatsApp
        </label>
        <div className="font-semibold mt-3">Events</div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={newTender} onChange={(e) => setNewTender(e.target.checked)} /> New tender match
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={closingSoon} onChange={(e) => setClosingSoon(e.target.checked)} /> Closing soon
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={paymentOverdue} onChange={(e) => setPaymentOverdue(e.target.checked)} /> Payment overdue
        </label>
        <button className="bg-blue-600 text-white rounded px-3 py-2" onClick={() => mutation.mutate()}>
          Save
        </button>
      </div>

      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Recent Notifications</h3>
        <div className="space-y-2 text-sm">
          {notifications?.map((n: any) => (
            <div key={n.id} className="border rounded p-2">
              <div className="font-semibold">{n.type}</div>
              <div className="text-gray-600">{n.channel}</div>
              <div className="text-gray-500 text-xs">{new Date(n.createdAt).toLocaleString()}</div>
            </div>
          ))}
          {(!notifications || notifications.length === 0) && <div className="text-gray-500 text-sm">No notifications yet.</div>}
        </div>
      </div>
    </div>
  );
}

