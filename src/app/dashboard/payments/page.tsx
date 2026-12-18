"use client";

import { useEffect, useRef, useState } from "react";

type Payment = {
  reference?: string;
  amount?: string | number;
  status?: string;
  [key: string]: unknown;
};

export default function PaymentsPage() {
  const [search, setSearch] = useState("");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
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
      <ul className="payments-list">
        {payments.map((payment, index) => {
          const { reference, amount, status, ...rest } = payment;
          const isExpanded = expanded === index;
          return (
            <li key={index} className="payments-row">
              <div className="payments-row-main">
                <span className="payments-cell payments-cell-reference">
                  {reference ?? "—"}
                </span>
                <span className="payments-cell payments-cell-amount">
                  {amount ?? "—"}
                </span>
                <span className="payments-cell payments-cell-status">
                  {status ?? "—"}
                </span>
                <button
                  type="button"
                  className="payments-expand"
                  aria-expanded={isExpanded}
                  onClick={() => setExpanded(isExpanded ? null : index)}
                >
                  {isExpanded ? "Hide details" : "Tap to expand"}
                </button>
              </div>
              {isExpanded && (
                <dl className="payments-row-details">
                  {Object.entries(rest).map(([key, value]) => (
                    <div key={key}>
                      <dt>{key}</dt>
                      <dd>{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          );
        })}
      </ul>
      <style jsx>{`
        .payments-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .payments-row {
          border-bottom: 1px solid #e5e7eb;
          padding: 0.5rem 0;
        }
        .payments-row-main {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 0.5rem;
          align-items: center;
        }
        .payments-cell {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .payments-expand {
          grid-column: 1 / -1;
          justify-self: start;
          background: none;
          border: none;
          color: #2563eb;
          cursor: pointer;
          padding: 0;
          font-size: 0.875rem;
        }
        .payments-row-details {
          margin: 0.5rem 0 0;
          display: grid;
          grid-template-columns: auto 1fr;
          gap: 0.25rem 0.75rem;
          font-size: 0.875rem;
        }
        .payments-row-details div {
          display: contents;
        }
        .payments-row-details dt {
          font-weight: 600;
        }
        .payments-row-details dd {
          margin: 0;
          word-break: break-word;
        }
        @media (min-width: 768px) {
          .payments-row-main {
            grid-template-columns: 2fr 1fr 1fr auto;
          }
          .payments-expand {
            grid-column: auto;
            justify-self: end;
          }
        }
      `}</style>
    </div>
  );
}
