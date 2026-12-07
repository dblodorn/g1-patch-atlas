import Atlas from "@/components/Atlas";
import Header from "@/components/Header";

export default function Page() {
  return (
    <>
      <Header path={[{ label: "NORD MODULAR G1 + MICRO" }, { label: "PATCH ATLAS" }]} />
      <main className="mx-auto grid max-w-[1212px] gap-10 pt-6 gutter-x">
        <Atlas />
      </main>
    </>
  );
}
