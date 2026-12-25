import Home, { homeMetadata } from "../components/home";

export const generateMetadata = () => homeMetadata("fr");
export default function Page() {
  return <Home locale="fr" />;
}
