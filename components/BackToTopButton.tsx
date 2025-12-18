import Link from "next/link";

export default function BackToTopButton() {
  return (
    <div style={{ margin: "16px 0" }}>
      <Link href="/">
        <button style={{ padding: "8px 16px", fontSize: "16px" }}>
          トップページに戻る
        </button>
      </Link>
    </div>
  );
}

