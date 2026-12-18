"use client";

import { useEffect, useRef, useState } from "react";

export default function PaymentsPage() {
  const [search, setSearch] = useState("");
  const [payments, setPayments] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/payments?search=${encodeURIComponent(search)}`
        );
        const data = await res.json();
        setPayments(data);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [search]);

  return (
    <div>
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search payments..."
      />
      {loading && <div role="status">Loading...</div>}
      <ul>
        {payments.map((payment, index) => (
          <li key={index}>{JSON.stringify(payment)}</li>
        ))}
      </ul>
    </div>
  );
}
