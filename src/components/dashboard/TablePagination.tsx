"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";

type TablePaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  loading?: boolean;
  itemLabel?: string;
  onPageChange: (page: number) => void;
};

const getPageItems = (
  totalPages: number,
  currentPage: number
): (number | "ellipsis")[] => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  const sortedPages = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];

  sortedPages.forEach((page, index) => {
    if (index > 0 && page - sortedPages[index - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  });

  return items;
};

const TablePagination = ({
  page,
  totalPages,
  total,
  pageSize,
  loading = false,
  itemLabel = "items",
  onPageChange,
}: TablePaginationProps) => {
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);
  const pageItems = totalPages > 0 ? getPageItems(totalPages, page) : [];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-500">
        Showing {startItem}-{endItem} of {total} {itemLabel}
      </p>

      {totalPages > 1 && (
        <Pagination className="mx-0 w-auto justify-start sm:justify-end">
          <PaginationContent>
            <PaginationItem>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => onPageChange(Math.max(1, page - 1))}
                className="gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
            </PaginationItem>

            {pageItems.map((item, index) =>
              item === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <Button
                    type="button"
                    variant={item === page ? "outline" : "ghost"}
                    size="icon"
                    disabled={loading}
                    onClick={() => onPageChange(item)}
                    aria-current={item === page ? "page" : undefined}
                    className={
                      item === page
                        ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-50 hover:text-red-700"
                        : ""
                    }
                  >
                    {item}
                  </Button>
                </PaginationItem>
              )
            )}

            <PaginationItem>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={page >= totalPages || loading}
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                className="gap-1"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default TablePagination;
