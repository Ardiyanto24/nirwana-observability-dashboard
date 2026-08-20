import { notFound } from "next/navigation";
import { getTraceWithSpans } from "@/lib/traces";

// Page debug JSON MENTAH (Milestone 5.2, decisions.md Keputusan 8) - bukan
// komponen UI waterfall jadi, itu wilayah Milestone 5.3 (di luar cakupan
// M5.2). Bersifat SEMENTARA, akan digantikan (bukan dihapus tanpa
// pengganti) begitu M5.3 membangun tampilan sungguhan.
export default async function DebugTracePage({
  params,
}: {
  params: Promise<{ traceId: string }>;
}) {
  const { traceId } = await params;
  const detail = await getTraceWithSpans(traceId);

  if (!detail) {
    notFound();
  }

  return (
    <pre style={{ padding: 16, fontSize: 12, whiteSpace: "pre-wrap" }}>
      {JSON.stringify(detail, null, 2)}
    </pre>
  );
}
