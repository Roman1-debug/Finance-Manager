"use client";

export default function DebugPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Database Connection Check</h1>
      <p className="mb-2">Check your terminal/console for the database URL being used.</p>
      <p className="text-sm text-gray-600">
        The connection string will be logged when you load this page.
      </p>
    </div>
  );
}