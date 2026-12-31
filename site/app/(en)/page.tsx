import Home from "@/app/components/pages/Home";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("en", "");
export default function Page() {
  return <Home locale="en" />;
}
