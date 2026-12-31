import Moved from "@/app/components/Moved";
import { movedMetadata } from "@/lib/metadata";
import { movedSlugs } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = movedSlugs;
type Props = Readonly<{ params: Promise<{ moved: string }> }>;
export async function generateMetadata({ params }: Props) {
  return movedMetadata("en", (await params).moved);
}
export default async function Page({ params }: Props) {
  return <Moved locale="en" moved={(await params).moved} />;
}
