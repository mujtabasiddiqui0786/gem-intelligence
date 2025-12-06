"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../../lib/api-client";
import { UploadFileType } from "@gem/shared";

export default function UploadsPage() {
  const queryClient = useQueryClient();
  const [fileType, setFileType] = useState<UploadFileType>(UploadFileType.GEM_CSV);
  const [file, setFile] = useState<File | null>(null);

  const { data } = useQuery({
    queryKey: ["uploads"],
    queryFn: async () => {
      const res = await api.get("/uploads").catch(() => ({ data: { data: { items: [] } } }));
      return res.data.data?.items || [];
    }
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("No file");
      const form = new FormData();
      form.append("file", file);
      form.append("fileType", fileType);
      return api.post("/uploads", form, { headers: { "Content-Type": "multipart/form-data" } });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["uploads"] })
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    uploadMutation.mutate();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Uploads</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded shadow p-4 space-y-3">
        <select className="border rounded p-2" value={fileType} onChange={(e) => setFileType(e.target.value as UploadFileType)}>
          {Object.values(UploadFileType).map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <input className="border rounded p-2" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button className="bg-blue-600 text-white rounded px-3 py-2" type="submit">
          Upload
        </button>
      </form>

      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Recent uploads</h3>
        <div className="space-y-2 text-sm">
          {data?.map((u: any) => (
            <div key={u.id} className="border rounded p-2 flex justify-between">
              <div>
                <div className="font-semibold">{u.fileName}</div>
                <div className="text-gray-600">{u.fileType}</div>
              </div>
              <div className="text-right text-gray-500">
                <div>{u.status}</div>
                <div className="text-xs">{new Date(u.createdAt).toLocaleString()}</div>
              </div>
            </div>
          ))}
          {(!data || data.length === 0) && <div className="text-gray-500 text-sm">No uploads yet.</div>}
        </div>
      </div>
    </div>
  );
}

