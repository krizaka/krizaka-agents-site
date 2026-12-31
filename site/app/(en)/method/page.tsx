import Method from "@/app/components/pages/Method";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("en", "method");
export default function Page() {
  return <Method locale="en" />;
}
