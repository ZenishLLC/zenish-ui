import { StatusPage } from "@/components/blocks/status-page";

const subscribe = () => new Promise<void>((done) => setTimeout(done, 600));

export default function StatusPageDemo() {
  return <StatusPage onSubscribe={subscribe} />;
}
