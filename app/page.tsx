import { PairEditor } from "@/components/chroma/pair-editor"
import { parsePairParams } from "@/lib/pairParams"

export default async function Page({ searchParams }: PageProps<"/">) {
  return <PairEditor initial={parsePairParams(await searchParams)} />
}
