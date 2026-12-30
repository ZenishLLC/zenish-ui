import { CustomerProfile } from "@/components/blocks/customer-profile";

const save = () => new Promise<void>((done) => setTimeout(done, 500));

export default function CustomerProfileDemo() {
  return <CustomerProfile onNote={save} />;
}
