import { FileManager } from "@/components/blocks/file-manager";

const wait = () => new Promise<void>((done) => setTimeout(done, 600));

export default function FileManagerDemo() {
  return <FileManager onUpload={wait} onDelete={wait} />;
}
