import { StokDarah } from "../components/StokDarah";
import { ProsedurDarah } from "../components/ProsedurDarah";
import { MainLayout } from "../components/MainLayout";

export default function StokDarahPage() {
  return (
    <MainLayout>
      <StokDarah />
      <ProsedurDarah />
    </MainLayout>
  );
}
