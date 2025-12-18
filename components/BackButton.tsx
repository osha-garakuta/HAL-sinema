"use client";
import { useRouter } from "next/navigation";

export default function BackButton({ style }: { style?: React.CSSProperties }) {
  const router = useRouter();
  return (
    <button
      onClick={() => router.back()}
      style={{
        position: "absolute",
        top: 16,
        right: 16,
        zIndex: 100,
        padding: "8px 20px",
        fontSize: "16px",
        background: "#1f2937", // さらに濃いグレー
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        fontWeight: "bold",
        transition: "background 0.2s",
        ...style,
      }}
      onMouseOver={e => (e.currentTarget.style.background = "#2563eb")}
      onMouseOut={e => (e.currentTarget.style.background = "#1f2937")}
    >
      戻る
    </button>
  );
}
