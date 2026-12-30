"use client";

import { Accordion, AccordionItem } from "@/components/ui/accordion";

const questions = [
  { value: "cancel", title: "Can I cancel at any time?", text: "Yes. You keep access until the end of the period you paid for." },
  { value: "seats", title: "How are seats counted?", text: "Anyone who can edit takes a seat. Viewers are free." },
  { value: "data", title: "Where is my data stored?", text: "In the region you pick when you create the workspace." },
];

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["cancel"]} variant="cards" className="max-w-96">
      {questions.map((question) => (
        <AccordionItem key={question.value} value={question.value} title={question.title}>
          {question.text}
        </AccordionItem>
      ))}
    </Accordion>
  );
}
