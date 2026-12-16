import { buildSearchIndex } from "@/components/site-home/searchIndex";
import { getCards } from "@/lib/blog/source";

/** The static blog index used by the home page search. New posts appear after rebuilding the export. */
export const dynamic = "force-static";

export async function GET() {
  const index = buildSearchIndex(await getCards());
  return Response.json(index);
}
