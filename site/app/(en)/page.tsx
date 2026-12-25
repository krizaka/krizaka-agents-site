import Home, { homeMetadata } from "../components/home/Home";

export const generateMetadata = () => homeMetadata("en");
export default function Page() {
  return <Home locale="en" />;
}
