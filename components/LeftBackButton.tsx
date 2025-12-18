"use client";
import { useRouter } from "next/navigation";

export default function LeftBackButton() {
  const router = useRouter();
  return (
    <button
      onClick={() => router.push("/")}
      style={{
        position: "absolute",
        top: 16,
        left: 16,
        zIndex: 100,
        padding: "8px 20px",
        fontSize: "16px",
        background: "#1f2937",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        fontWeight: "bold",
        transition: "background 0.2s"
      }}
      onMouseOver={e => (e.currentTarget.style.background = "#2563eb")}
      onMouseOut={e => (e.currentTarget.style.background = "#1f2937")}
    >
      戻る
    </button>
  );
}
