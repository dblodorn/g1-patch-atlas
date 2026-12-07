import Atlas from "@/components/Atlas";
import Header from "@/components/Header";

export default function Page() {
  return (
    <main className="mx-auto grid max-w-[1180px] gap-10">
      <Header path={[{ label: "NORD MODULAR G1 + MICRO" }, { label: "PATCH ATLAS" }]} />
      <Atlas />
    </main>
  );
}
