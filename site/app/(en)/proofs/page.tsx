import Proofs from "@/app/components/pages/Proofs";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("en", "proofs");
export default function Page() {
  return <Proofs locale="en" />;
}
