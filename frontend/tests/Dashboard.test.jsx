import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Dashboard from '../src/components/Dashboard';

vi.mock('../src/api/traffic', () => ({
  getTrafficRecords: vi.fn(),
  getCountryTraffic: vi.fn(),
  getVehicleTypeTraffic: vi.fn(),
  createTrafficRecord: vi.fn(),
  updateTrafficRecord: vi.fn(),
  deleteTrafficRecord: vi.fn(),
}));

import {
  getTrafficRecords,
  getCountryTraffic,
  getVehicleTypeTraffic,
} from '../src/api/traffic';

const mockRecords = [
  {
    id: 1,
    country: 'USA',
    vehicle_type: 'car',
    count: 100,
    recorded_at: '2025-01-01T12:00:00.000Z',
    created_at: '2025-01-01T12:00:00.000Z',
    updated_at: '2025-01-01T12:00:00.000Z',
  },
];

const mockCountries = [{ country: 'USA', total: 100 }];
const mockVehicles = [{ vehicle_type: 'car', total: 100 }];

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state initially', () => {
    getTrafficRecords.mockReturnValue(new Promise(() => {}));
    getCountryTraffic.mockReturnValue(new Promise(() => {}));
    getVehicleTypeTraffic.mockReturnValue(new Promise(() => {}));

    render(<Dashboard />);
    expect(screen.getByText('Loading traffic data...')).toBeInTheDocument();
  });

  it('renders dashboard with charts and records', async () => {
    getTrafficRecords.mockResolvedValue(mockRecords);
    getCountryTraffic.mockResolvedValue(mockCountries);
    getVehicleTypeTraffic.mockResolvedValue(mockVehicles);

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('Country-wise Traffic')).toBeInTheDocument();
    });

    expect(screen.getByText('Vehicle Type Distribution')).toBeInTheDocument();
    expect(screen.getByText('USA')).toBeInTheDocument();
    expect(screen.getByText('Add Record')).toBeInTheDocument();
  });

  it('shows error state when fetch fails', async () => {
    getTrafficRecords.mockRejectedValue(new Error('Network error'));
    getCountryTraffic.mockRejectedValue(new Error('Network error'));
    getVehicleTypeTraffic.mockRejectedValue(new Error('Network error'));

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });
});
