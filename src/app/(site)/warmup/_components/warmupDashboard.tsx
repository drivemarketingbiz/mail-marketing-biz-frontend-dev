"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { WarmupConfig } from "@/interfaces/warmup";
import { Button } from "@/components/ui/button";
import { MdOutlineAutoMode } from "react-icons/md";
import { useState } from "react";
import WarmupConfigSheet from "./warmupConfigSheet";
import { DataTable } from "@/components/dataTable";
import { columns } from "./columns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function WarmupDashboard() {
  const [isNewConfigOpen, setIsNewConfigOpen] = useState(false);
  const [status, setStatus] = useState("all");

  const { data: warmupConfigs, isLoading, refetch } = useApiQuery<Response<WarmupConfig[]>>(
    ["warmup-configs"],
    "/warmup"
  );

  const filteredData = warmupConfigs?.data.filter(
    (config) => status === "all" || config.status.toLowerCase() === status.toLowerCase()
  ) || [];

  const filterComponent = (
    <div className="flex space-x-2">
      <Select value={status} onValueChange={setStatus}>
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="paused">Paused</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <>
      <DataTable
        title="Email Warmup"
        action={
          <Button
            size="sm"
            icon={<MdOutlineAutoMode />}
            onClick={() => setIsNewConfigOpen(true)}
          >
            New Warmup Config
          </Button>
        }
        columns={columns}
        data={filteredData}
        filterComponent={filterComponent}
        refresh={refetch}
        loading={isLoading}
      />
      <WarmupConfigSheet
        isOpen={isNewConfigOpen}
        onClose={() => setIsNewConfigOpen(false)}
      />
    </>
  );
} 