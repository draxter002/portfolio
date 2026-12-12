import { getPortfolioData } from "@/lib/data";
import { PortfolioClient } from "@/components/PortfolioClient";


export default async function HomePage() {
  const data = await getPortfolioData();

  return <PortfolioClient data={data} />;
}
