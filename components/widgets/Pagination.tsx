"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, ButtonProps, buttonVariants } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number; // pages to show around current page
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
  className,
}) => {
  if (totalPages <= 1) return null;

  const createPageArray = () => {
    const pages: (number | "ellipsis")[] = [];

    let startPage = Math.max(currentPage - siblingCount, 1);
    let endPage = Math.min(currentPage + siblingCount, totalPages);

    if (startPage > 1) pages.push(1);
    if (startPage > 2) pages.push("ellipsis");

    for (let i = startPage; i <= endPage; i++) pages.push(i);

    if (endPage < totalPages - 1) pages.push("ellipsis");
    if (endPage < totalPages) pages.push(totalPages);

    return pages;
  };

  const pages = createPageArray();

  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn("flex justify-center space-x-1", className)}
    >
      {/* Previous Button */}
      <Button
        size="sm"
        variant="outline"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <ChevronLeft className="h-4 w-4 mr-1" />
        Previous
      </Button>

      {/* Page Numbers */}
      {pages.map((page, idx) =>
        page === "ellipsis" ? (
          <span
            key={idx}
            className="flex h-9 w-9 items-center justify-center text-gray-400"
          >
            <MoreHorizontal className="h-4 w-4" />
          </span>
        ) : (
          <Button
            key={idx}
            size="sm"
            variant={page === currentPage ? "outline" : "ghost"}
            onClick={() => onPageChange(page)}
            disabled={page === currentPage}
          >
            {page}
          </Button>
        )
      )}

      {/* Next Button */}
      <Button
        size="sm"
        variant="outline"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
        <ChevronRight className="h-4 w-4 ml-1" />
      </Button>
    </nav>
  );
};

export default Pagination;
