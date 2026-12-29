import React, { useState, useMemo, forwardRef } from "react";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  SlidersHorizontal,
  Download,
  Eye,
  Check,
  MoreVertical,
  AlertCircle,
  X,
} from "lucide-react";
import { cn } from "../ui/cn";
import { Pagination } from "../ui/Pagination";
import { EmptyState } from "../ui/EmptyState";
import { Checkbox } from "../ui/Checkbox";
import { Dropdown } from "../ui/Dropdown";
import { Button } from "../ui/Button";
import { exportToCsv } from "@/lib/exports";

// ============================================================================
// 1. ExportCsvButton Component
// ============================================================================
export function ExportCsvButton({ data = [], columns = [], filename = "table-export" }) {
  const handleExport = () => {
    if (!data || data.length === 0) return;
    const visibleCols = columns
      .filter((col) => !col.hidden && !col.skipExport)
      .map((col) => ({
        header: col.header || col.key || col.accessor,
        accessor: col.accessor || col.key,
      }));
    exportToCsv(data, filename, visibleCols);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      leftIcon={<Download className="w-3.5 h-3.5" />}
      disabled={!data || data.length === 0}
    >
      Export CSV
    </Button>
  );
}

// ============================================================================
// 2. ColumnVisibility Dropdown
// ============================================================================
export function ColumnVisibility({ columns = [], hiddenColumns = [], onToggleColumn }) {
  const items = columns.map((col) => {
    const key = col.key || col.accessor;
    const isVisible = !hiddenColumns.includes(key);

    return {
      label: (
        <div className="flex items-center justify-between w-full">
          <span>{col.header || key}</span>
          {isVisible && <Check className="w-3.5 h-3.5 text-brand-400" />}
        </div>
      ),
      onClick: () => onToggleColumn(key),
    };
  });

  return (
    <Dropdown
      trigger={
        <Button variant="outline" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
          Columns
        </Button>
      }
      items={items}
      align="right"
      size="sm"
    />
  );
}

// ============================================================================
// 3. TableToolbar Component
// ============================================================================
export function TableToolbar({
  search = "",
  onSearchChange,
  searchPlaceholder = "Search records...",
  filters = [],
  filterState = {},
  onFilterChange,
  columns = [],
  hiddenColumns = [],
  onToggleColumn,
  selectedCount = 0,
  bulkActions = [],
  data = [],
  filename = "export",
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2">
      {/* Left: Search & Filter Chips */}
      <div className="flex flex-wrap items-center gap-2 flex-1">
        {onSearchChange && (
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-8 py-1.5 bg-slate-900/90 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Dynamic Filters */}
        {filters.map((filter) => {
          const currentVal = filterState[filter.key] ?? "";
          return (
            <div key={filter.key} className="relative">
              <select
                value={currentVal}
                onChange={(e) => onFilterChange?.(filter.key, e.target.value)}
                className="h-8 pl-2.5 pr-7 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer appearance-none"
              >
                <option value="">{filter.label || `All ${filter.key}`}</option>
                {filter.options?.map((opt) => (
                  <option key={opt.value ?? opt} value={opt.value ?? opt}>
                    {opt.label ?? opt}
                  </option>
                ))}
              </select>
              <SlidersHorizontal className="w-3 h-3 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          );
        })}

        {/* Selected Counter for Bulk Actions */}
        {selectedCount > 0 && (
          <div className="flex items-center gap-2 px-2.5 py-1 bg-brand-500/10 border border-brand-500/20 rounded-lg text-xs text-brand-400 font-medium">
            <span>{selectedCount} selected</span>
            {bulkActions.map((action, idx) => (
              <Button
                key={idx}
                variant={action.variant || "secondary"}
                size="xs"
                onClick={action.onClick}
                leftIcon={action.icon}
              >
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Column Visibility & CSV Export */}
      <div className="flex items-center gap-2 self-end sm:self-auto">
        <ColumnVisibility
          columns={columns}
          hiddenColumns={hiddenColumns}
          onToggleColumn={onToggleColumn}
        />
        <ExportCsvButton data={data} columns={columns} filename={filename} />
      </div>
    </div>
  );
}

// ============================================================================
// 4. Main DataTable Component
// ============================================================================
export const DataTable = forwardRef(
  (
    {
      columns = [], // [{ key, header, render, sortable, width, align }]
      data = [],
      loading = false,
      isLoading = false,
      error = null,
      emptyState = null,
      emptyTitle = "No records found",
      emptyDescription = "No operational records match your active query or filters.",
      emptyIcon,
      emptyAction,
      page = 1,
      pageSize = 10,
      total,

      onPageChange,
      onPageSizeChange,
      sort, // { key, direction }
      onSortChange,
      search,
      onSearchChange,
      filters = [], // [{ key, label, options }]
      onFiltersChange,
      rowActions = [], // array of actions or (row) => actions
      bulkActions = [],
      selectable = false,
      onRowClick,
      filename = "export",
      className,
      ...props
    },
    ref
  ) => {
    // Internal states for local fallback when unmanaged
    const [localPage, setLocalPage] = useState(1);
    const [localPageSize, setLocalPageSize] = useState(pageSize || 10);
    const [localSort, setLocalSort] = useState({ key: null, direction: "asc" });
    const [localSearch, setLocalSearch] = useState("");
    const [filterState, setFilterState] = useState({});
    const [selectedRows, setSelectedRows] = useState([]);
    const [hiddenColumns, setHiddenColumns] = useState([]);

    const activePage = onPageChange ? page : localPage;
    const activePageSize = onPageSizeChange ? pageSize : localPageSize;
    const activeSort = onSortChange ? sort : localSort;
    const activeSearch = onSearchChange ? search : localSearch;

    const handleSortToggle = (columnKey) => {
      let nextDirection = "asc";
      if (activeSort?.key === columnKey) {
        if (activeSort.direction === "asc") nextDirection = "desc";
        else nextDirection = null;
      }

      const nextSort = nextDirection ? { key: columnKey, direction: nextDirection } : null;
      if (onSortChange) {
        onSortChange(nextSort);
      } else {
        setLocalSort(nextSort || { key: null, direction: "asc" });
      }
    };

    const handleSearchChange = (val) => {
      if (onSearchChange) onSearchChange(val);
      else setLocalSearch(val);
      if (onPageChange) onPageChange(1);
      else setLocalPage(1);
    };

    const handleFilterChange = (key, val) => {
      const next = { ...filterState, [key]: val };
      if (!val) delete next[key];
      setFilterState(next);
      onFiltersChange?.(next);
      if (onPageChange) onPageChange(1);
      else setLocalPage(1);
    };

    const handleToggleColumn = (key) => {
      setHiddenColumns((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
      );
    };

    // Client-side filtering & sorting fallback if unmanaged
    const filteredData = useMemo(() => {
      if (onSearchChange || onFiltersChange) return data; // Server-managed

      let res = [...data];

      // Local search
      if (activeSearch) {
        const q = activeSearch.toLowerCase();
        res = res.filter((item) =>
          Object.values(item).some((val) => {
            if (val === null || val === undefined) return false;
            if (typeof val === "object") {
              return Object.values(val).some((sub) =>
                String(sub).toLowerCase().includes(q)
              );
            }
            return String(val).toLowerCase().includes(q);
          })
        );
      }

      // Local filter
      Object.entries(filterState).forEach(([fKey, fVal]) => {
        if (fVal) {
          res = res.filter((item) => String(item[fKey]) === String(fVal));
        }
      });

      // Local sort
      if (activeSort?.key) {
        const { key, direction } = activeSort;
        res.sort((a, b) => {
          const aVal = a[key];
          const bVal = b[key];
          if (aVal === bVal) return 0;
          if (aVal === null || aVal === undefined) return 1;
          if (bVal === null || bVal === undefined) return -1;
          if (typeof aVal === "number" && typeof bVal === "number") {
            return direction === "asc" ? aVal - bVal : bVal - aVal;
          }
          const strA = String(aVal).toLowerCase();
          const strB = String(bVal).toLowerCase();
          return direction === "asc" ? (strA < strB ? -1 : 1) : strA > strB ? -1 : 1;
        });
      }

      return res;
    }, [data, activeSearch, filterState, activeSort, onSearchChange, onFiltersChange]);

    const totalCount = total !== undefined ? total : filteredData.length;
    const totalPages = Math.ceil(totalCount / activePageSize) || 1;

    const displayData = useMemo(() => {
      if (onPageChange) return data; // Server paginated
      const start = (activePage - 1) * activePageSize;
      return filteredData.slice(start, start + activePageSize);
    }, [data, filteredData, activePage, activePageSize, onPageChange]);

    // Selection handlers
    const isAllSelected =
      displayData.length > 0 &&
      displayData.every((row) => selectedRows.includes(row.id || row._id || row));
    const isSomeSelected =
      displayData.some((row) => selectedRows.includes(row.id || row._id || row)) && !isAllSelected;

    const toggleSelectAll = (checked) => {
      if (checked) {
        const allIds = displayData.map((r) => r.id || r._id || r);
        setSelectedRows(Array.from(new Set([...selectedRows, ...allIds])));
      } else {
        const pageIds = displayData.map((r) => r.id || r._id || r);
        setSelectedRows(selectedRows.filter((id) => !pageIds.includes(id)));
      }
    };

    const toggleRowSelect = (rowId) => {
      setSelectedRows((prev) =>
        prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]
      );
    };

    const visibleColumns = columns.filter(
      (col) => !hiddenColumns.includes(col.key || col.accessor)
    );

    return (
      <div ref={ref} className={cn("space-y-2.5 w-full", className)} {...props}>
        {/* Table Toolbar */}
        <TableToolbar
          search={activeSearch}
          onSearchChange={handleSearchChange}
          filters={filters}
          filterState={filterState}
          onFilterChange={handleFilterChange}
          columns={columns}
          hiddenColumns={hiddenColumns}
          onToggleColumn={handleToggleColumn}
          selectedCount={selectedRows.length}
          bulkActions={bulkActions}
          data={displayData}
          filename={filename}
        />

        {/* Error Alert Display */}
        {error && (
          <div className="p-3 bg-rose-950/40 border border-rose-800 rounded-xl flex items-center gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{typeof error === "string" ? error : error.message || "Failed to load records."}</span>
          </div>
        )}

        {/* Desktop Table Container (hidden below md breakpoint) */}
        <div className="hidden md:block rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold select-none">
                  {selectable && (
                    <th className="w-10 px-3 py-3 text-center">
                      <Checkbox
                        checked={isAllSelected}
                        indeterminate={isSomeSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all rows"
                      />
                    </th>
                  )}
                  {visibleColumns.map((col) => {
                    const key = col.key || col.accessor;
                    const isSorted = activeSort?.key === key;

                    return (
                      <th
                        key={key}
                        style={{ width: col.width }}
                        onClick={() => col.sortable && handleSortToggle(key)}
                        className={cn(
                          "px-4 py-3",
                          col.sortable && "cursor-pointer hover:text-white transition-colors",
                          col.align === "right" && "text-right",
                          col.align === "center" && "text-center"
                        )}
                      >
                        <div
                          className={cn(
                            "inline-flex items-center gap-1.5",
                            col.align === "right" && "justify-end",
                            col.align === "center" && "justify-center"
                          )}
                        >
                          <span>{col.header || key}</span>
                          {col.sortable && (
                            <span className="shrink-0">
                              {isSorted ? (
                                activeSort.direction === "asc" ? (
                                  <ArrowUp className="w-3.5 h-3.5 text-brand-400" />
                                ) : (
                                  <ArrowDown className="w-3.5 h-3.5 text-brand-400" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-600 hover:text-slate-400" />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                  {rowActions.length > 0 && <th className="w-12 px-3 py-3 text-right">Actions</th>}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/60">
                {Boolean(loading || isLoading) ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {selectable && (
                        <td className="px-3 py-3.5 text-center">
                          <div className="w-4 h-4 bg-slate-800 rounded mx-auto" />
                        </td>
                      )}
                      {visibleColumns.map((col, cIdx) => (
                        <td key={cIdx} className="px-4 py-3.5">
                          <div
                            className={cn(
                              "h-3.5 bg-slate-800/80 rounded",
                              cIdx === 0
                                ? "w-3/4"
                                : cIdx === 1
                                ? "w-1/2"
                                : cIdx === 2
                                ? "w-2/3"
                                : "w-1/3"
                            )}
                          />
                        </td>
                      ))}
                      {rowActions.length > 0 && <td className="px-3 py-3.5" />}
                    </tr>
                  ))
                ) : displayData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions.length > 0 ? 1 : 0)}
                      className="px-4 py-8"
                    >
                      {emptyState || (
                        <EmptyState
                          icon={emptyIcon}
                          title={emptyTitle}
                          description={emptyDescription}
                          action={
                            emptyAction ||
                            (activeSearch || Object.values(filterState).some(Boolean) ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  handleSearchChange("");
                                  setFilterState({});
                                }}
                              >
                                Clear Active Filters
                              </Button>
                            ) : null)
                          }
                        />
                      )}
                    </td>
                  </tr>
                ) : (
                  displayData.map((row, rIdx) => {
                    const rowId = row.id || row._id || rIdx;
                    const isSelected = selectedRows.includes(rowId);
                    const actionsList =
                      typeof rowActions === "function" ? rowActions(row) : rowActions;

                    return (
                      <tr
                        key={rowId}
                        onClick={() => onRowClick?.(row)}
                        className={cn(
                          "transition-colors hover:bg-slate-800/40",
                          isSelected && "bg-brand-500/5",
                          onRowClick && "cursor-pointer"
                        )}
                      >
                        {selectable && (
                          <td
                            className="px-3 py-3 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Checkbox
                              checked={isSelected}
                              onChange={() => toggleRowSelect(rowId)}
                              aria-label={`Select row ${rowId}`}
                            />
                          </td>
                        )}
                        {visibleColumns.map((col) => {
                          const key = col.key || col.accessor;
                          const cellValue = row[key];
                          return (
                            <td
                              key={key}
                              className={cn(
                                "px-4 py-3 text-slate-300",
                                col.align === "right" && "text-right",
                                col.align === "center" && "text-center"
                              )}
                            >
                              {col.render ? col.render(cellValue, row) : cellValue ?? "—"}
                            </td>
                          );
                        })}
                        {actionsList.length > 0 && (
                          <td
                            className="px-3 py-3 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Dropdown
                              trigger={
                                <button
                                  type="button"
                                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                                  aria-label="Row actions"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>
                              }
                              items={actionsList.map((act) => ({
                                ...act,
                                onClick: () => act.onClick(row),
                              }))}
                              align="right"
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card Fallback (displayed below md breakpoint) */}
        <div className="md:hidden space-y-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2.5 animate-pulse"
              >
                <div className="h-4 bg-slate-800 rounded w-1/3" />
                <div className="h-3 bg-slate-800/80 rounded w-2/3" />
                <div className="h-3 bg-slate-800/60 rounded w-1/2" />
              </div>
            ))
          ) : displayData.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              {emptyState || <EmptyState title="No records found" />}
            </div>
          ) : (
            displayData.map((row, rIdx) => {
              const rowId = row.id || row._id || rIdx;
              const isSelected = selectedRows.includes(rowId);
              const actionsList =
                typeof rowActions === "function" ? rowActions(row) : rowActions;

              return (
                <div
                  key={rowId}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    "rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2 text-xs transition-colors",
                    isSelected && "border-brand-500/50 bg-brand-500/5",
                    onRowClick && "cursor-pointer active:bg-slate-800/60"
                  )}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    {selectable && (
                      <div onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onChange={() => toggleRowSelect(rowId)}
                        />
                      </div>
                    )}
                    <span className="font-mono text-[11px] text-slate-500">#{rowId}</span>
                    {actionsList.length > 0 && (
                      <div onClick={(e) => e.stopPropagation()}>
                        <Dropdown
                          trigger={
                            <button className="p-1 text-slate-400 hover:text-white">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          }
                          items={actionsList.map((act) => ({
                            ...act,
                            onClick: () => act.onClick(row),
                          }))}
                          align="right"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {visibleColumns.map((col) => {
                      const key = col.key || col.accessor;
                      const cellValue = row[key];
                      return (
                        <div key={key} className="flex flex-col">
                          <span className="text-[10px] text-slate-500 uppercase font-semibold">
                            {col.header || key}
                          </span>
                          <span className="text-slate-200 mt-0.5 truncate">
                            {col.render ? col.render(cellValue, row) : cellValue ?? "—"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Controls */}
        <Pagination
          currentPage={activePage}
          totalPages={totalPages}
          totalItems={totalCount}
          pageSize={activePageSize}
          onPageChange={(p) => {
            if (onPageChange) onPageChange(p);
            else setLocalPage(p);
          }}
          onPageSizeChange={(sz) => {
            if (onPageSizeChange) onPageSizeChange(sz);
            else {
              setLocalPageSize(sz);
              setLocalPage(1);
            }
          }}
        />
      </div>
    );
  }
);

DataTable.displayName = "DataTable";
export default DataTable;
