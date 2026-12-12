import { PartnerStage } from "@/components/dashboard/PartnerStage";
import { QuestWorkspace } from "@/components/dashboard/QuestWorkspace";
import { RankLedgerCard } from "@/components/dashboard/RankLedgerCard";

export default function HomePage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md lg:sticky lg:top-24">
        <PartnerStage />
        <RankLedgerCard />
      </aside>
      <section className="lg:col-span-8">
        <QuestWorkspace />
      </section>
    </div>
  );
}
