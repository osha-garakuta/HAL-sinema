// typescript
// File: `components/ImagePicker.tsx`
import React, { useRef, useState, useEffect } from "react";

type Props = {
  existingUrls?: string[]; // 既にアップロード済みの画像 URL を渡す（任意）
  value?: File | null;
  onChange: (file: File | null, url?: string | null) => void;
  label?: string;
};

export default function ImagePicker({ existingUrls = [], value = null, onChange, label = "ポスター画像" }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (value) {
      const url = URL.createObjectURL(value);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
    // if value is null, keep preview as-is only when cleared via onChange
  }, [value]);

  const openFilePicker = () => inputRef.current?.click();

  const handleFile = (file: File | null) => {
    if (!file) {
      setPreview(null);
      onChange(null, null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    onChange(file, null);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    handleFile(f);
  };

  const selectExisting = (url: string) => {
    // 既存画像を選んだ場合は file を null にして url を返す
    setPreview(url);
    onChange(null, url);
    setModalOpen(false);
  };

  const clear = () => {
    setPreview(null);
    onChange(null, null);
  };

  return (
    <div>
      <label className="text-sm block mb-2">{label}</label>

      <div className="flex items-start gap-4">
        <div className="w-40 h-60 bg-gray-800 border border-gray-700 rounded overflow-hidden flex items-center justify-center">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="preview" className="object-cover w-full h-full" />
          ) : (
            <div className="text-gray-400 text-sm p-2">プレビューなし</div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onInputChange}
            className="hidden"
          />
          <button type="button" onClick={openFilePicker} className="px-3 py-2 bg-blue-600 rounded">
            デバイスから選択
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className="px-3 py-2 bg-gray-700 rounded">
            既存画像から選択
          </button>
          <button type="button" onClick={clear} className="px-3 py-2 bg-red-600 rounded text-sm">
            クリア
          </button>
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        >
          <div className="bg-gray-900 p-4 rounded max-w-3xl w-full">
            <div className="flex justify-between items-center mb-3">
              <div className="text-white">既存画像を選択</div>
              <button onClick={() => setModalOpen(false)} className="text-gray-300">閉じる</button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {existingUrls.length === 0 && <div className="text-gray-400 col-span-4">既存画像はありません</div>}
              {existingUrls.map((u) => (
                <button key={u} onClick={() => selectExisting(u)} className="w-full h-32 overflow-hidden rounded">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="thumb" className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

