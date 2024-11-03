"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { WarmupConfig } from "@/interfaces/warmup";
import { Button } from "@/components/ui/button";
import { MdOutlineAutoMode, MdDoneAll, MdPendingActions } from "react-icons/md";
import { RiCloseCircleLine, RiProgress8Fill } from "react-icons/ri";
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
import { KPICard } from "@/components/KPICard";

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

  // Calculate stats from warmup configs
  const warmupStats = {
    total: warmupConfigs?.data?.length || 0,
    active: warmupConfigs?.data?.filter(config => config.status === "active").length || 0,
    completed: warmupConfigs?.data?.filter(config => config.status === "completed").length || 0,
    failed: warmupConfigs?.data?.filter(config => config.status === "failed").length || 0,
  };

  const KPIs = [
    {
      label: "Total Warmup Configs",
      value: warmupStats.total,
      change: null,
      icon: RiProgress8Fill,
    },
    {
      label: "Active Warmups",
      value: warmupStats.active,
      change: null,
      icon: MdPendingActions,
    },
    {
      label: "Completed Warmups",
      value: warmupStats.completed,
      change: null,
      icon: MdDoneAll,
    },
    {
      label: "Failed Warmups",
      value: warmupStats.failed,
      change: null,
      icon: RiCloseCircleLine,
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-6 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          {KPIs.map((kpi, index) => (
            <KPICard kpi={kpi} key={index} />
          ))}
        </div>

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
      </div>
      <WarmupConfigSheet
        isOpen={isNewConfigOpen}
        onClose={() => setIsNewConfigOpen(false)}
      />
    </>
  );
} 