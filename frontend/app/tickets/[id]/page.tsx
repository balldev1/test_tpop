"use client";

import React, { useState, useEffect } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

type UpdateTicketPayload = {
  title?: string;
  description?: string;
  status?: TicketStatus;
};

const statuses: TicketStatus[] = ["OPEN", "IN_PROGRESS", "RESOLVED"];

const fetchTicket = async (id: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets/${id}`);
  if (!res.ok) throw new Error(`Failed to fetch ticket: ${res.status}`);
  return res.json();
};

const updateTicket = async (ticket: {
  id: string;
  title?: string;
  description?: string;
  status?: "OPEN" | "IN_PROGRESS" | "RESOLVED";
}) => {
  // ส่งเฉพาะ field ที่มีค่า
  const body: UpdateTicketPayload = {};
  if (ticket.title) body.title = ticket.title;
  if (ticket.description) body.description = ticket.description;
  if (ticket.status) body.status = ticket.status;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/tickets/${ticket.id}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) throw new Error(`Failed to update ticket: ${res.status}`);
  return res.json();
};

const deleteTicket = async (id: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete ticket: ${res.status}`);
  return res.json();
};

export default function TicketDetail(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(props.params);

  const router = useRouter();

  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["ticket", id],
    queryFn: () => fetchTicket(id),
  });

  // dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // sync data
  useEffect(() => {
    if (data) {
      setEditTitle(data.title);
      setEditDesc(data.description);
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: updateTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
      alert("Ticket updated successfully!");
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown error";
      alert(`Failed to update ticket: ${message}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTicket,
    onSuccess: () => {
      alert("Ticket deleted successfully!");
      router.push("/tickets");
    },
  });

  const ticket: Ticket = data;

  const handleSave = () => {
    const updates: Partial<Pick<Ticket, "title" | "description">> = {};

    if (editTitle && editTitle !== ticket.title) updates.title = editTitle;
    if (editDesc && editDesc !== ticket.description)
      updates.description = editDesc;

    if (Object.keys(updates).length === 0) {
      alert("No changes to save.");
      return;
    }

    if (window.confirm("Are you sure you want to save changes?")) {
      updateMutation.mutate({ id: ticket.id, ...updates });
      setIsDialogOpen(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure to delete this ticket?")) {
      deleteMutation.mutate(ticket.id);
    }
  };

  if (isLoading) return <div>Loading ticket...</div>;
  if (error instanceof Error) return <div>Error: {error.message}</div>;
  if (!data) return <div>Ticket not found</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Ticket Detail</h1>

      <div className="mb-4">
        <h2 className="font-semibold text-lg">{ticket.title}</h2>
        <p>{ticket.description}</p>
        <div className="flex gap-4 mt-2">
          <span>Priority: {ticket.priority}</span>
          <span>Status: {ticket.status}</span>
          <span>Created: {new Date(ticket.createdAt).toLocaleString()}</span>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setIsDialogOpen(true)}
          className="px-2 py-1 bg-yellow-500 text-white rounded">
          Edit
        </button>
        <button
          onClick={handleDelete}
          className="px-2 py-1 bg-red-500 text-white rounded">
          Delete
        </button>
        <Link
          href="/tickets"
          className="px-2 py-1 bg-red-500 text-white rounded">
          Back Ticket
        </Link>
      </div>

      {/* Update status */}
      <div className="mb-4 flex gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            disabled={ticket.status === s}
            onClick={() => updateMutation.mutate({ id: ticket.id, status: s })}
            className={`px-2 py-1 border rounded ${
              ticket.status === s
                ? "bg-gray-400 text-white"
                : "bg-blue-500 text-white"
            }`}>
            Set {s}
          </button>
        ))}
      </div>

      {/* Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white text-black p-4 rounded shadow-md w-96">
            <h2 className="text-xl font-bold mb-2">Edit Ticket</h2>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="border p-2 w-full mb-2"
            />
            <textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="border p-2 w-full mb-2"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsDialogOpen(false)}
                className="px-3 py-1 bg-gray-400 text-white rounded">
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-3 py-1 bg-green-500 text-white rounded">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
