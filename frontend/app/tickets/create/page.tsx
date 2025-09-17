"use client";

import Link from "next/link";
import { useState } from "react";

export default function CreateTicket() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("LOW");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const validateForm = () => {
    if (!title.trim()) return "Title is required";
    if (title.length < 5) return "Title must be at least 5 characters";
    if (description.length > 5000)
      return "Description too long (max 5000 chars)";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      setErrorMessage(error);
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, priority }),
      });

      if (!res.ok) throw new Error("Failed to create ticket");

      setStatus("success");
      setTitle("");
      setDescription("");
      setPriority("LOW");
    } catch (err: unknown) {
      setStatus("error");
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Unknown error occurred");
      }
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 border rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Create Ticket</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="border p-2 w-full rounded"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="border p-2 w-full rounded"
            rows={4}
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="border p-2 w-full rounded">
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className={`w-full py-2 rounded text-white ${
            status === "loading"
              ? "bg-gray-400"
              : "bg-blue-600 hover:bg-blue-700"
          }`}>
          {status === "loading" ? "Creating..." : "Create Ticket"}
        </button>
        <Link
          href="/tickets"
          className="px-2 py-1 bg-rose-500 text-white rounded">
          Back
        </Link>
      </form>

      {/* Feedback */}
      <div className="mt-4">
        {errorMessage && <p className="text-red-500">{errorMessage}</p>}
        {status === "success" && (
          <p className="text-green-600">✅ Ticket created successfully!</p>
        )}
        {status === "error" && !errorMessage && (
          <p className="text-red-500">❌ Failed to create ticket.</p>
        )}
      </div>
    </div>
  );
}
