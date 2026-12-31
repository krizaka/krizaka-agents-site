import Moved from "@/app/components/Moved";
import { movedMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export { movedSlugs as generateStaticParams } from "@/lib/pages";
type Props = Readonly<{ params: Promise<{ moved: string }> }>;
export async function generateMetadata({ params }: Props) {
  return movedMetadata("en", (await params).moved);
}
export default async function Page({ params }: Props) {
  return <Moved locale="en" moved={(await params).moved} />;
}
