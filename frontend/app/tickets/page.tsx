// "use client";

// import { useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import Link from "next/link";

// interface Ticket {
//   id: string;
//   title: string;
//   description: string;
//   priority: "LOW" | "MEDIUM" | "HIGH";
//   status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
//   createdAt: string;
//   updatedAt: string;
// }

// // fetch tickets
// const fetchTickets = async (params) => {
//   const query = new URLSearchParams(
//     Object.fromEntries(
//       Object.entries(params)
//         .filter(([_, v]) => v !== "")
//         .map(([k, v]) => [k, String(v)])
//     )
//   ).toString();

//   const res = await fetch(
//     `${process.env.NEXT_PUBLIC_API_URL}/tickets?${query}`
//   );
//   if (!res.ok) throw new Error(`Failed to fetch tickets: ${res.status}`);
//   return res.json();
// };

// export default function TicketList() {
//   // UI state
//   const [statusFilter, setStatusFilter] = useState("");
//   const [priorityFilter, setPriorityFilter] = useState("");
//   const [searchInput, setSearchInput] = useState("");

//   // Applied state → จะส่งให้ API
//   const [appliedFilters, setAppliedFilters] = useState({
//     status: "",
//     priority: "",
//     search: "",
//   });

//   const [pagination, setPagination] = useState({
//     page: 1,
//     pageSize: 10,
//   });

//   // React Query
//   const { data, isLoading, error, refetch } = useQuery({
//     queryKey: ["tickets", appliedFilters, pagination],
//     queryFn: () =>
//       fetchTickets({
//         ...appliedFilters,
//         ...pagination,
//       }),
//     enabled: true,
//   });

//   // Apply button → update appliedFilters แล้ว refetch
//   const handleApply = () => {
//     setAppliedFilters({
//       status: statusFilter,
//       priority: priorityFilter,
//       search: searchInput,
//     });
//     setPagination((prev) => ({ ...prev, page: 1 }));
//     refetch();
//   };

//   const handleReset = () => {
//     setStatusFilter("");
//     setPriorityFilter("");
//     setSearchInput("");
//     setAppliedFilters({ status: "", priority: "", search: "" });
//     setPagination((prev) => ({ ...prev, page: 1 }));
//     refetch();
//   };

//   const tickets: Ticket[] = data?.data ?? [];
//   const total: number = data?.total ?? 0;
//   const totalPages = Math.ceil(total / pagination.pageSize);

//   const handlePageChange = (newPage: number) => {
//     setPagination((prev) => ({ ...prev, page: newPage }));
//     refetch();
//   };

//   return (
//     <div className="p-4">
//       <h1 className="text-xl font-bold mb-4">Tickets</h1>

//       {/* Filters */}
//       <div className="flex gap-2 mb-4 flex-wrap">
//         <select
//           value={statusFilter}
//           onChange={(e) => setStatusFilter(e.target.value)}>
//           <option value="">All Status</option>
//           <option value="OPEN">OPEN</option>
//           <option value="IN_PROGRESS">IN_PROGRESS</option>
//           <option value="RESOLVED">RESOLVED</option>
//         </select>

//         <select
//           value={priorityFilter}
//           onChange={(e) => setPriorityFilter(e.target.value)}>
//           <option value="">All Priority</option>
//           <option value="LOW">LOW</option>
//           <option value="MEDIUM">MEDIUM</option>
//           <option value="HIGH">HIGH</option>
//         </select>

//         <input
//           type="text"
//           placeholder="Search title/description"
//           value={searchInput}
//           onChange={(e) => setSearchInput(e.target.value)}
//         />

//         <button
//           className="bg-blue-500 text-white px-2 rounded"
//           onClick={handleApply}>
//           Apply
//         </button>
//         <button
//           className="bg-gray-500 text-white px-2 rounded"
//           onClick={handleReset}>
//           Reset
//         </button>

//         <Link
//           href="/tickets/create"
//           className="px-2 py-1 bg-rose-500 text-white rounded">
//           Create Ticket
//         </Link>
//       </div>

//       {/* States */}
//       {isLoading && <div>Loading tickets...</div>}
//       {error instanceof Error && (
//         <div className="text-red-500">Error: {error.message}</div>
//       )}
//       {!isLoading && tickets.length === 0 && <div>No tickets found</div>}

//       {/* Table */}
//       {!isLoading && tickets.length > 0 && (
//         <table className="w-full border border-gray-200 rounded">
//           <thead>
//             <tr className="bg-zinc-600">
//               <th className="p-2 border">Title</th>
//               <th className="p-2 border">Description</th>
//               <th className="p-2 border">Priority</th>
//               <th className="p-2 border">Status</th>
//               <th className="p-2 border">Created At</th>
//               <th className="p-2 border">Action</th>
//             </tr>
//           </thead>
//           <tbody>
//             {tickets.map((ticket) => (
//               <tr key={ticket.id} className="hover:bg-zinc-900 cursor-pointer">
//                 <td className="p-2 border">{ticket.title}</td>
//                 <td className="p-2 border">{ticket.description}</td>
//                 <td className="p-2 border">{ticket.priority}</td>
//                 <td className="p-2 border">{ticket.status}</td>
//                 <td className="p-2 border">
//                   {new Date(ticket.createdAt).toLocaleString()}
//                 </td>
//                 <td className="p-2 border">
//                   <Link
//                     href={`/tickets/${ticket.id}`}
//                     className="bg-green-500 text-white px-2 py-1 rounded">
//                     View
//                   </Link>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex gap-2 mt-4">
//           <button
//             disabled={pagination.page === 1}
//             onClick={() => handlePageChange(pagination.page - 1)}
//             className="px-2 cursor-pointer py-1 border rounded disabled:opacity-50">
//             Prev
//           </button>
//           {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
//             <button
//               key={p}
//               onClick={() => handlePageChange(p)}
//               className={`px-2 py-1 border cursor-pointer rounded ${
//                 p === pagination.page ? "bg-blue-500 text-white" : ""
//               }`}>
//               {p}
//             </button>
//           ))}
//           <button
//             disabled={pagination.page === totalPages}
//             onClick={() => handlePageChange(pagination.page + 1)}
//             className="px-2 cursor-pointer py-1 border rounded disabled:opacity-50">
//             Next
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
  updatedAt: string;
}

type TicketFilters = {
  status?: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  priority?: "LOW" | "MEDIUM" | "HIGH";
  search?: string;
  page?: number;
  pageSize?: number;
};

// fetch tickets
const fetchTickets = async (params: TicketFilters) => {
  const query = new URLSearchParams(
    Object.entries(params)
      .filter(([_, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/tickets?${query}`
  );
  if (!res.ok) throw new Error(`Failed to fetch tickets: ${res.status}`);
  return res.json();
};

export default function TicketList() {
  // UI state
  const [statusFilter, setStatusFilter] = useState<
    "OPEN" | "IN_PROGRESS" | "RESOLVED" | ""
  >("");
  const [priorityFilter, setPriorityFilter] = useState<
    "LOW" | "MEDIUM" | "HIGH" | ""
  >("");
  const [searchInput, setSearchInput] = useState("");

  // Applied state → จะส่งให้ API
  const [appliedFilters, setAppliedFilters] = useState<TicketFilters>({});

  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 });

  // React Query
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["tickets", appliedFilters, pagination],
    queryFn: () =>
      fetchTickets({
        ...appliedFilters,
        ...pagination,
      }),
    enabled: true,
  });

  // Apply button → update appliedFilters แล้ว refetch
  const handleApply = () => {
    setAppliedFilters({
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
      search: searchInput || undefined,
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
    refetch();
  };

  const handleReset = () => {
    setStatusFilter("");
    setPriorityFilter("");
    setSearchInput("");
    setAppliedFilters({});
    setPagination((prev) => ({ ...prev, page: 1 }));
    refetch();
  };

  const tickets: Ticket[] = data?.data ?? [];
  const total: number = data?.total ?? 0;
  const totalPages = Math.ceil(total / pagination.pageSize);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    refetch();
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Tickets</h1>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as "" | "OPEN" | "IN_PROGRESS" | "RESOLVED"
            )
          }>
          <option value="">All Status</option>
          <option value="OPEN">OPEN</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="RESOLVED">RESOLVED</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) =>
            setPriorityFilter(e.target.value as "" | "LOW" | "MEDIUM" | "HIGH")
          }>
          <option value="">All Priority</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
        </select>

        <input
          type="text"
          placeholder="Search title/description"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <button
          className="bg-blue-500 text-white px-2 rounded"
          onClick={handleApply}>
          Apply
        </button>
        <button
          className="bg-gray-500 text-white px-2 rounded"
          onClick={handleReset}>
          Reset
        </button>

        <Link
          href="/tickets/create"
          className="px-2 py-1 bg-rose-500 text-white rounded">
          Create Ticket
        </Link>
      </div>

      {/* States */}
      {isLoading && <div>Loading tickets...</div>}
      {error instanceof Error && (
        <div className="text-red-500">Error: {error.message}</div>
      )}
      {!isLoading && tickets.length === 0 && <div>No tickets found</div>}

      {/* Table */}
      {!isLoading && tickets.length > 0 && (
        <table className="w-full border border-gray-200 rounded">
          <thead>
            <tr className="bg-zinc-600">
              <th className="p-2 border">Title</th>
              <th className="p-2 border">Description</th>
              <th className="p-2 border">Priority</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Created At</th>
              <th className="p-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="hover:bg-zinc-900 cursor-pointer">
                <td className="p-2 border">{ticket.title}</td>
                <td className="p-2 border">{ticket.description}</td>
                <td className="p-2 border">{ticket.priority}</td>
                <td className="p-2 border">{ticket.status}</td>
                <td className="p-2 border">
                  {new Date(ticket.createdAt).toLocaleString()}
                </td>
                <td className="p-2 border">
                  <Link
                    href={`/tickets/${ticket.id}`}
                    className="bg-green-500 text-white px-2 py-1 rounded">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex gap-2 mt-4">
          <button
            disabled={pagination.page === 1}
            onClick={() => handlePageChange(pagination.page - 1)}
            className="px-2 cursor-pointer py-1 border rounded disabled:opacity-50">
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => handlePageChange(p)}
              className={`px-2 py-1 border cursor-pointer rounded ${
                p === pagination.page ? "bg-blue-500 text-white" : ""
              }`}>
              {p}
            </button>
          ))}
          <button
            disabled={pagination.page === totalPages}
            onClick={() => handlePageChange(pagination.page + 1)}
            className="px-2 cursor-pointer py-1 border rounded disabled:opacity-50">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
