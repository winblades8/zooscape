import React from "react";

export default function SimpleStats() {
  // Hard-coded per your ask; change easily later
  const totalAnimals = 3;
  const animalType = "Lion";

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border p-4">
        <div className="text-sm text-gray-500">Total Animals</div>
        <div className="text-3xl font-semibold">{totalAnimals}</div>
      </div>
      <div className="rounded-lg border p-4">
        <div className="text-sm text-gray-500">Animal Type</div>
        <div className="text-3xl font-semibold">{animalType}</div>
      </div>
    </div>
  );
}