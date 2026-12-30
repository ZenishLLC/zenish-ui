import { Avatar, AvatarGroup } from "@/components/ui/avatar";

const team = ["Mara Lindholm", "Jonas Weber", "Priya Raman", "Tomás Vega", "Ada Okafor", "Lee Chen"].map((name) => ({ name }));

export default function AvatarDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar name="Mara Lindholm" size="sm" />
        <Avatar name="Jonas Weber" status="away" />
        <Avatar name="Priya Raman" size="lg" status="online" />
        <Avatar name="Northwind" size="lg" shape="square" />
      </div>
      <AvatarGroup people={team} max={4} trailing="on this project" />
    </div>
  );
}
