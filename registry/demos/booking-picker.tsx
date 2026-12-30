import { BookingPicker } from "@/components/blocks/booking-picker";

const book = () => new Promise<void>((done) => setTimeout(done, 600));

export default function BookingPickerDemo() {
  return <BookingPicker onBook={book} />;
}
