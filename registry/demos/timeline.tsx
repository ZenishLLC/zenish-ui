import { CheckIcon, GitPullRequestIcon, MessageSquareIcon, RocketIcon } from "lucide-react";
import { Timeline } from "@/components/ui/timeline";

const name = (text: string) => <span className="font-medium">{text}</span>;

export default function TimelineDemo() {
  return (
    <Timeline
      className="max-w-84"
      events={[
        { id: "1", icon: <GitPullRequestIcon />, tone: "brand", time: "09:12", title: <>{name("Jonas Weber")} opened “Split refund worker”</> },
        {
          id: "2",
          icon: <MessageSquareIcon />,
          time: "10:40",
          title: <>{name("Mara Lindholm")} asked a question</>,
          content: <p className="rounded-xl border border-border bg-card px-3 py-2 shadow-xs">What happens to jobs already in the old queue?</p>,
        },
        { id: "3", icon: <CheckIcon />, tone: "success", time: "11:05", title: "All 214 checks passed" },
        { id: "4", icon: <RocketIcon />, tone: "success", time: "11:20", title: <>{name("Mara Lindholm")} deployed to production</> },
      ]}
    />
  );
}
