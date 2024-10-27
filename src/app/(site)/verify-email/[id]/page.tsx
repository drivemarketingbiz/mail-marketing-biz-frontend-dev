"use client";

import { useParams } from "next/navigation";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { VerificationJob } from "@/interfaces/job";
import PageHeader from "@/components/pageheader";
import { KPICard } from "@/components/KPICard";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MdOutlineVerifiedUser, MdOutlineEmail } from "react-icons/md";
import { RiContactsLine } from "react-icons/ri";

const columns: ColumnDef<any>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="py-4 px-0 hover:bg-transparent"
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "isVerified",
    header: "Verified",
    cell: ({ row }) => (
      <Badge variant={row.original.isVerified ? "default" : "secondary"}>
        {row.original.isVerified ? "Yes" : "No"}
      </Badge>
    ),
  },
];

export default function VerificationJobDetails() {
  const params = useParams();
  const jobId = params.id as string;

  const {
    data: verificationJob,
    isFetching: isFetchingVerificationJob,
    refetch: refetchVerificationJob,
  } = useApiQuery<Response<VerificationJob>>(
    ["verification-job", jobId],
    `/verify-email/job/${jobId}`
  );

  const KPIs = [
    {
      label: "Total Contacts",
      value: verificationJob?.data.scrapingJob.contactsScraped || 0,
      change: null,
      icon: RiContactsLine,
    },
    {
      label: "Total Emails",
      value: verificationJob?.data.totalEmails || 0,
      change: null,
      icon: MdOutlineEmail,
    },
    {
      label: "Verified Emails",
      value: verificationJob?.data.verifiedEmails || 0,
      change: null,
      icon: MdOutlineVerifiedUser,
    },
  ];

  return (
    <div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
      <PageHeader title={`Verification Job: ${verificationJob?.data.id || ""}`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
        {KPIs.map((kpi, index) => (
          <KPICard kpi={kpi} key={index} />
        ))}
      </div>

      <DataTable
        title="Verification Details"
        columns={[
          ...columns,
          {
            id: "actions",
            cell: ({ row }) => {
              const contact = row.original;
              return (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem
                      onClick={() => navigator.clipboard.writeText(contact.email)}
                    >
                      Copy Email
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>Remove Contact</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            },
          },
        ]}
        data={verificationJob?.data.scrapingJob.contacts ?? []}
        refresh={refetchVerificationJob}
        loading={isFetchingVerificationJob}
      />
    </div>
  );
}
