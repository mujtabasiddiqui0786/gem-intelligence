"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../../../lib/api-client";
import { TenderDecision } from "@gem/shared";

export default function TenderDetailPage() {
  const params = useParams();
  const tenderId = params?.id as string;
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["tender", tenderId],
    queryFn: async () => {
      const res = await api.get(`/tenders/${tenderId}`);
      return res.data.data;
    },
    enabled: Boolean(tenderId)
  });

  const scoreMutation = useMutation({
    mutationFn: async () => api.post(`/tenders/${tenderId}/score`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tender", tenderId] })
  });

  const analyseMutation = useMutation({
    mutationFn: async () => api.post(`/tenders/${tenderId}/analyse`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tender", tenderId] })
  });

  const decisionMutation = useMutation({
    mutationFn: async (decision: TenderDecision) => api.patch(`/tenders/${tenderId}/decision`, { decision }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tender", tenderId] })
  });

  if (isLoading || !data) return <div>Loading...</div>;
  const { tender, aiAnalysis, orgScore, buyer } = data;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold">{tender.title}</h1>
          <p className="text-gray-600">{tender.description}</p>
          <div className="text-sm text-gray-500">
            Category: {tender.categoryCode} | Location: {tender.location || "N/A"}
          </div>
        </div>
        <div className="space-x-2">
          <button className="bg-blue-600 text-white rounded px-3 py-1" onClick={() => analyseMutation.mutate()}>
            Run AI Summary
          </button>
          <button className="bg-green-600 text-white rounded px-3 py-1" onClick={() => scoreMutation.mutate()}>
            Compute Score
          </button>
        </div>
      </div>

      {buyer && (
        <div className="bg-white shadow rounded p-3 text-sm text-gray-700">
          <div className="font-semibold mb-1">Buyer</div>
          <div>{buyer.name}</div>
          <div className="text-gray-500">{buyer.department}</div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white shadow rounded p-3">
          <h3 className="font-semibold mb-2">AI Summary</h3>
          <p className="text-sm text-gray-700">{aiAnalysis?.summary || "Not processed yet."}</p>
          <p className="text-sm text-gray-600 mt-2">Eligibility: {aiAnalysis?.eligibilityNotes || "-"}</p>
          {aiAnalysis?.documentsRequired && Array.isArray(aiAnalysis.documentsRequired) && (
            <div className="text-sm text-gray-600 mt-2">
              Documents:
              <ul className="list-disc ml-4">
                {(aiAnalysis.documentsRequired as any[]).map((d, idx) => (
                  <li key={idx}>{String(d)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="bg-white shadow rounded p-3">
          <h3 className="font-semibold mb-2">Suitability</h3>
          {orgScore ? (
            <div className="text-sm">
              <div>Suitability: {orgScore.suitabilityScore}</div>
              <div>Profitability: {orgScore.profitabilityScore}</div>
              <div className="text-gray-600 mt-1">{orgScore.fitReason}</div>
            </div>
          ) : (
            <div className="text-sm text-gray-500">Score not computed.</div>
          )}
        </div>
      </div>

      <div className="bg-white shadow rounded p-3">
        <h3 className="font-semibold mb-2">Decision</h3>
        <div className="flex gap-2">
          {Object.values(TenderDecision).map((d) => (
            <button
              key={d}
              className="px-3 py-1 rounded border text-sm"
              onClick={() => decisionMutation.mutate(d as TenderDecision)}
              disabled={decisionMutation.isLoading}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

