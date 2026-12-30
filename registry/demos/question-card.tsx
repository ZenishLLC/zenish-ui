"use client";
import { useState } from "react";
import { QuestionCard } from "@/components/ai/question-card";
export default function QuestionCardDemo() {
  const [a, set] = useState("");
  return a ? (
    <p>Writing for {a.toLowerCase()}</p>
  ) : (
    <QuestionCard
      question="Who will read the update?"
      choices={["The project team", "All customers", "New contributors"]}
      onAnswer={set}
    />
  );
}
