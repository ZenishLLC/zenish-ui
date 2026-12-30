"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";

export default function PaginationDemo() {
  const [page, setPage] = useState(6);
  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination count={24} page={page} onPageChange={setPage} />
      <p className="text-xs text-muted-foreground tabular-nums">
        {(page - 1) * 50 + 1} to {page * 50} of 1,200 orders
      </p>
    </div>
  );
}
