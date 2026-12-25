import Home, { homeMetadata } from "../components/home/Home";

export const generateMetadata = () => homeMetadata("fr");
export default function Page() {
  return <Home locale="fr" />;
}
