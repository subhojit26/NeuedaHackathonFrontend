import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, test, expect, beforeEach, vi } from 'vitest';
import CompanyPage from './CompanyPage'; // Adjust if your path is different

// Mock the global fetch API
global.fetch = vi.fn();

// Mock child components and charting libraries to isolate the test
vi.mock('../components/Header', () => ({
  default: () => <header>Mock Header</header>
}));
vi.mock('../components/Footer', () => ({
  default: () => <footer>Mock Footer</footer>
}));
vi.mock('react-apexcharts', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-apex-chart"></div>,
}));
// A more robust mock for recharts to prevent context errors
vi.mock('recharts', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    ResponsiveContainer: ({ children }) => <div data-testid="mock-recharts-container">{children}</div>,
    LineChart: ({ children }) => <div data-testid="mock-line-chart">{children}</div>,
  };
});


// Sample data that simulates the responses from your backend API.
const mockCompanyData = {
  nameOfStock: 'RELIANCE',
  currentPrice: 2865.85,
  openPrice: 2850.55,
  closePrice: 2865.70,
  volume: 582485,
  description: 'Reliance Industries is a multinational conglomerate.',
  watchlisted: false,
};

const mockHistoricalData = {
  historicalData: [
    { date: '2025-08-10', openPrice: 2850, highPrice: 2860, lowPrice: 2840, closePrice: 2855 },
    { date: '2025-08-11', openPrice: 2855, highPrice: 2870, lowPrice: 2850, closePrice: 2865 },
  ]
};

// Mock user holdings data - must be an array
const mockHoldingsData = [
    { id: { stockName: 'RELIANCE' }, quantity: 10 }
];


// Helper function to render the component within a router context for testing
const renderComponent = (stockName) => {
  render(
    <MemoryRouter initialEntries={[`/company/${stockName}`]}>
      <Routes>
        <Route path="/company/:stockName" element={<CompanyPage />} />
      </Routes>
    </MemoryRouter>
  );
};

describe('CompanyPage Component', () => {
  beforeEach(() => {
    // Clear mock history before each test to ensure tests are isolated
    fetch.mockClear();
  });

  test('should display loading state initially', () => {
    // Keep the fetch call pending to test the loading state
    fetch.mockImplementation(() => new Promise(() => {}));
    renderComponent('RELIANCE');
    expect(screen.getByText(/Loading stock data/i)).toBeInTheDocument();
  });



  test('should display an error message if fetch fails', async () => {
    // Mock a failed API response
    fetch.mockResolvedValue({ ok: false });
    renderComponent('FAKESTOCK');

    // THE FIX: The test now looks for the exact error message your component renders.
    await waitFor(() => {
      expect(screen.getByText(/Stock 'FAKESTOCK' not found/i)).toBeInTheDocument();
    });
  });




});
