// typescript
// File: `components/MovieForm.tsx`
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

function generateSafeFileName(file: File): string {
  const parts = file.name.split(".");
  let ext = parts.length > 1 ? String(parts[parts.length - 1]).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  if (!ext) {
    const mime = file.type || "";
    const m = mime.split("/")[1];
    if (m) ext = m.replace(/[^a-z0-9]/g, "");
  }
  const baseRaw = file.name.replace(/\.[^/.]+$/, "");
  const base = baseRaw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/_+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
  const id = Date.now();
  return ext ? `${id}_${base}.${ext}` : `${id}_${base}`;
}

async function uploadPoster(file: File): Promise<string> {
  const bucket = "posters";
  const fileName = generateSafeFileName(file);
  const arrayBuffer = await file.arrayBuffer();
  const fileData = new Uint8Array(arrayBuffer);
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(fileName, fileData, { upsert: true, contentType: file.type });
  if (uploadError) throw new Error(uploadError.message || "アップロードに失敗しました");
  const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
  return (data?.publicUrl ?? "");
}

export default function MovieForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [existingUrl, setExistingUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!posterFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(posterFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [posterFile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let poster_url = "";
      if (existingUrl) {
        poster_url = existingUrl;
      } else if (posterFile) {
        poster_url = await uploadPoster(posterFile);
      }
      const params = new URLSearchParams({
        title,
        poster_url,
      });
      router.push(`/admin/movies/new/confirm?${params.toString()}`);
    } catch (err: any) {
      console.error("upload error:", err?.message ?? err);
      alert("画像アップロードに失敗しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="タイトル"
        required
        className="w-full p-2 bg-gray-900 border border-gray-700 text-white"
      />

      <div className="flex items-center gap-4">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            setPosterFile(f);
            if (f) setExistingUrl(null);
          }}
        />
        {previewUrl && <img src={previewUrl} alt="preview" className="w-24 h-32 object-cover rounded" />}
        {!previewUrl && existingUrl && (
          <img src={existingUrl} alt="existing" className="w-24 h-32 object-cover rounded" />
        )}
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
          {loading ? "アップロード中..." : "次へ"}
        </button>
      </div>
    </form>
  );
}
