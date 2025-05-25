import React from "react";
import {
	ColumnDef,
	flexRender,
	getCoreRowModel,
	useReactTable,
	getPaginationRowModel,
	getSortedRowModel,
	SortingState,
	getFilteredRowModel,
	ColumnFiltersState,
	PaginationState,
} from "@tanstack/react-table";

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCwIcon, ChevronDown } from "lucide-react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface PaginationProps {
	currentPage: number;
	totalPages: number;
	onPageChange: (page: number) => void;
	pageSize: number;
	onPageSizeChange: (pageSize: number) => void;
}

interface DataTableProps<TData, TValue> {
	title?: string;
	action?: React.ReactNode;
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	filterComponent?: React.ReactNode;
	refresh?: () => void;
	loading?: boolean;
	className?: string;
	rowClassName?: (row: { original: TData }) => string;
	pagination?: PaginationProps;
	searchProps?: {
		value: string;
		onChange: (value: string) => void;
		placeholder?: string;
	};
}

export function DataTable<TData, TValue>({
	title,
	action,
	columns,
	data,
	filterComponent,
	refresh,
	loading,
	className,
	rowClassName,
	pagination,
	searchProps,
}: DataTableProps<TData, TValue>) {
	const [sorting, setSorting] = React.useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
		[]
	);
	const [globalFilter, setGlobalFilter] = React.useState("");
	const [rowsPerPage, setRowsPerPage] = React.useState(
		pagination?.pageSize || 10
	);

	// Track pagination state internally for client-side pagination
	const [paginationState, setPaginationState] = React.useState<PaginationState>(
		{
			pageIndex: 0,
			pageSize: rowsPerPage,
		}
	);

	// Determine if we're using server-side pagination
	const isServerPagination = !!pagination;

	React.useEffect(() => {
		if (pagination) {
			setRowsPerPage(pagination.pageSize);
		}
	}, [pagination]);

	// Update internal pagination state when rowsPerPage changes
	React.useEffect(() => {
		setPaginationState((prev) => ({
			...prev,
			pageSize: rowsPerPage,
		}));
	}, [rowsPerPage]);

	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		onSortingChange: setSorting,
		getSortedRowModel: getSortedRowModel(),
		onColumnFiltersChange: setColumnFilters,
		getFilteredRowModel: getFilteredRowModel(),
		onGlobalFilterChange: setGlobalFilter,
		globalFilterFn: (row, columnId, value) => {
			const getValue = (obj: any, path: string) => {
				if (!path) return "";
				const keys = path.split(".");
				return keys.reduce((o, k) => (o || {})[k], obj) || "";
			};

			// Get all column accessors
			const accessors = columns
				.map((col) => {
					const colDef = col as any;
					return typeof colDef.accessorKey === "string"
						? colDef.accessorKey
						: "";
				})
				.filter(Boolean);

			// Add phoneNumber explicitly to ensure it's checked
			if (
				!accessors.includes("phoneNumber") &&
				(row.original as any).phoneNumber
			) {
				accessors.push("phoneNumber");
			}

			// Check if any accessor contains the filter value
			const accessorMatch = accessors.some((accessor) => {
				const cellValue = getValue(row.original, accessor);
				if (cellValue === null || cellValue === undefined) return false;
				return String(cellValue).toLowerCase().includes(value.toLowerCase());
			});

			if (accessorMatch) return true;

			// If no match found in accessors, check all properties of the original object
			const searchValue = value.toLowerCase();
			const checkObject = (obj: any): boolean => {
				if (!obj || typeof obj !== "object") return false;

				return Object.entries(obj).some(([key, val]) => {
					// Skip internal properties
					if (key.startsWith("_")) return false;

					// Check primitive values
					if (val === null || val === undefined) return false;
					if (typeof val !== "object") {
						return String(val).toLowerCase().includes(searchValue);
					}

					// Recursively check objects
					return checkObject(val);
				});
			};

			return checkObject(row.original);
		},
		state: {
			sorting,
			columnFilters,
			globalFilter,
			pagination: isServerPagination ? undefined : paginationState,
		},
		onPaginationChange: isServerPagination ? undefined : setPaginationState,
		manualPagination: isServerPagination,
		pageCount: isServerPagination ? pagination.totalPages : undefined,
	});

	const handlePageSizeChange = (value: string) => {
		const newPageSize = Number(value);
		setRowsPerPage(newPageSize);

		if (pagination) {
			pagination.onPageSizeChange(newPageSize);
		}
	};

	// Generate skeleton rows for loading state
	const renderSkeletonRows = () => {
		const skeletonRows = [];
		const numRows = rowsPerPage;

		for (let i = 0; i < numRows; i++) {
			skeletonRows.push(
				<TableRow key={`skeleton-${i}`}>
					{columns.map((_, colIndex) => (
						<TableCell key={`skeleton-cell-${i}-${colIndex}`}>
							<Skeleton className="h-8 w-full" />
						</TableCell>
					))}
				</TableRow>
			);
		}

		return skeletonRows;
	};

	return (
		<Card className={cn("w-full", className)}>
			{title && (
				<CardHeader className="flex flex-row items-center justify-between space-y-2 sm:space-y-0">
					<CardTitle>{title}</CardTitle>
					{action}
				</CardHeader>
			)}
			<CardContent className="overflow-x-auto">
				<div className="flex flex-col md:flex-row items-start gap-2 md:items-center py-4">
					<Input
						placeholder={searchProps?.placeholder || "Filter all columns..."}
						value={searchProps ? searchProps.value : globalFilter ?? ""}
						onChange={(event) => {
							if (searchProps) {
								searchProps.onChange(event.target.value);
							} else {
								setGlobalFilter(String(event.target.value));
							}
						}}
						className="w-[250px]"
						disabled={loading}
					/>
					{filterComponent}
					<div className="flex items-center gap-2 md:justify-end ml-auto space-x-2 flex-wrap">
						<Select
							value={rowsPerPage.toString()}
							onValueChange={handlePageSizeChange}
							disabled={loading}
						>
							<SelectTrigger className="w-[120px]">
								<SelectValue placeholder="Rows per page" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="10">10 rows</SelectItem>
								<SelectItem value="20">20 rows</SelectItem>
								<SelectItem value="50">50 rows</SelectItem>
							</SelectContent>
						</Select>
						<Button
							variant="outline"
							icon={
								<RefreshCwIcon
									className={cn("w-3 h-3", loading && "animate-spin")}
								/>
							}
							onClick={refresh}
							loading={loading}
							disabled={loading}
						>
							Refresh
						</Button>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									variant="outline"
									className="ml-auto"
									disabled={loading}
								>
									Columns
									<ChevronDown className="ml-2 h-4 w-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								{table
									.getAllColumns()
									.filter((column) => column.getCanHide())
									.map((column) => {
										return (
											<DropdownMenuCheckboxItem
												key={column.id}
												className="capitalize"
												checked={column.getIsVisible()}
												onCheckedChange={(value) =>
													column.toggleVisibility(!!value)
												}
											>
												{column.id}
											</DropdownMenuCheckboxItem>
										);
									})}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div>
				<div className="border">
					<Table>
						<TableHeader>
							{table.getHeaderGroups().map((headerGroup) => (
								<TableRow key={headerGroup.id}>
									{headerGroup.headers.map((header) => {
										return (
											<TableHead key={header.id} className="text-nowrap">
												{header.isPlaceholder
													? null
													: flexRender(
															header.column.columnDef.header,
															header.getContext()
													  )}
											</TableHead>
										);
									})}
								</TableRow>
							))}
						</TableHeader>
						<TableBody>
							{loading ? (
								renderSkeletonRows()
							) : table.getRowModel().rows?.length ? (
								table.getRowModel().rows.map((row) => (
									<TableRow
										key={row.id}
										data-state={row.getIsSelected() && "selected"}
										className={rowClassName ? rowClassName(row) : ""}
									>
										{row.getVisibleCells().map((cell) => (
											<TableCell key={cell.id}>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext()
												)}
											</TableCell>
										))}
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell
										colSpan={columns.length}
										className="h-24 text-center"
									>
										{searchProps?.value || globalFilter ? (
											<div className="flex flex-col items-center justify-center text-muted-foreground">
												<p>
													No results found for{" "}
													<b>{searchProps?.value || globalFilter}</b>
												</p>
												<p className="text-sm">
													Try adjusting your search or filters
												</p>
											</div>
										) : (
											<div className="flex flex-col items-center justify-center text-muted-foreground">
												<p>No data available</p>
											</div>
										)}
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
				<div className="flex items-center justify-between space-x-2 py-4">
					<div className="text-sm text-muted-foreground">
						{loading ? (
							<Skeleton className="h-5 w-40" />
						) : pagination ? (
							<>
								Showing {(pagination.currentPage - 1) * pagination.pageSize + 1}{" "}
								to{" "}
								{Math.min(
									pagination.currentPage * pagination.pageSize,
									pagination.totalPages * pagination.pageSize
								)}{" "}
								of {pagination.totalPages * pagination.pageSize} results
							</>
						) : (
							<>
								Showing{" "}
								{paginationState.pageIndex * paginationState.pageSize + 1} to{" "}
								{Math.min(
									(paginationState.pageIndex + 1) * paginationState.pageSize,
									table.getFilteredRowModel().rows.length
								)}{" "}
								of {table.getPreFilteredRowModel().rows.length} results
							</>
						)}
					</div>
					<div className="flex items-center gap-2">
						{pagination ? (
							<>
								<Button
									variant="outline"
									size="sm"
									onClick={() =>
										pagination.onPageChange(pagination.currentPage - 1)
									}
									disabled={loading || pagination.currentPage <= 1}
								>
									Previous
								</Button>
								<Button
									variant="outline"
									size="sm"
									onClick={() =>
										pagination.onPageChange(pagination.currentPage + 1)
									}
									disabled={
										loading || pagination.currentPage >= pagination.totalPages
									}
								>
									Next
								</Button>
							</>
						) : (
							<>
								<Button
									variant="outline"
									size="sm"
									onClick={() => table.previousPage()}
									disabled={loading || !table.getCanPreviousPage()}
								>
									Previous
								</Button>
								<Button
									variant="outline"
									size="sm"
									onClick={() => table.nextPage()}
									disabled={loading || !table.getCanNextPage()}
								>
									Next
								</Button>
							</>
						)}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
