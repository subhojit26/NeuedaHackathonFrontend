// src/pages/Dashboard.test.jsx
import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import { describe, test, vi, beforeEach } from "vitest";
import Dashboard from "./Dashboard";

// Mock fetch
global.fetch = vi.fn();

// Mock child components
vi.mock("@/components/Header", () => ({
  default: () => <header>Mock Header</header>,
}));
vi.mock("@/components/StockCard", () => ({
  default: ({ name }) => <div>StockCard: {name}</div>,
}));
vi.mock("@/components/PortfolioSummary", () => ({
  default: () => <div>Mock PortfolioSummary</div>,
}));

const mockWatchlist = [
  {
    nameOfStock: "RELIANCE",
    currentPrice: 2800,
    openPrice: 2750,
    availableVolume: 1000,
  },
];

const mockHoldings = [
  {
    id: { stockName: "TCS" },
    quantity: 5,
    priceAtWhichHeGot: 3500,
    date: "2025-08-10",
    holdingPeriod: 10,
  },
];

const mockPnL = { overallPnL: 1200 };

const renderDashboard = () => {
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  );
};

describe("Dashboard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("displays loading state initially", async () => {
    fetch.mockImplementation(() => new Promise(() => {})); // never resolves
    renderDashboard();
    expect(screen.getByRole("button", { name: /refresh/i })).toBeDisabled();
  });

  test("displays error state when watchlist fetch fails", async () => {
    fetch
      .mockResolvedValueOnce({ ok: false }) // watchlist
      .mockResolvedValueOnce({ ok: true, json: async () => mockHoldings }) // holdings
      .mockResolvedValueOnce({ ok: true, json: async () => mockPnL }); // PnL

    renderDashboard();

    await waitFor(() => {
      expect(
        screen.getByText(/Error: Failed to fetch watchlist/i)
      ).toBeInTheDocument();
    });
  });

  test("displays data when all fetch calls succeed", async () => {
    fetch
      .mockResolvedValueOnce({ ok: true, json: async () => mockWatchlist }) // watchlist
      .mockResolvedValueOnce({ ok: true, json: async () => mockHoldings }) // holdings
      .mockResolvedValueOnce({ ok: true, json: async () => mockPnL }); // PnL

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText(/StockCard: RELIANCE/i)).toBeInTheDocument();
      expect(screen.getByText(/Mock PortfolioSummary/i)).toBeInTheDocument();
    });
  });
});
