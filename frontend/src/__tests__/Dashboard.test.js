import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { AuthProvider } from '../context/AuthContext';

// Mock the api service
jest.mock('../services/api', () => ({
  getEquipment: jest.fn(),
  getRequests: jest.fn(),
}));

import { getEquipment, getRequests } from '../services/api';

// Mock AuthContext with authenticated user
jest.mock('../context/AuthContext', () => ({
  ...jest.requireActual('../context/AuthContext'),
  useAuth: () => ({
    user: { id: '1', username: 'testuser', role: 'student', name: 'Test User' },
    token: 'mock-token',
    isAuthenticated: true,
  }),
}));

const renderDashboard = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <Dashboard />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Dashboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getEquipment.mockResolvedValue([
      {
        id: '1',
        name: 'Test Camera',
        category: 'Camera',
        condition: 'Good',
        available: 2,
        quantity: 3,
      },
      {
        id: '2',
        name: 'Test Laptop',
        category: 'Laptop',
        condition: 'Excellent',
        available: 1,
        quantity: 2,
      },
    ]);

    getRequests.mockResolvedValue([
      {
        id: '1',
        equipmentName: 'Test Camera',
        status: 'pending',
        requestedAt: '2024-01-15',
      },
    ]);
  });

  test('renders dashboard with welcome message', async () => {
    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/dashboard/i) || screen.getByText(/welcome/i)).toBeInTheDocument();
    });
  });

  test('displays equipment statistics', async () => {
    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/total equipment/i) || screen.getByText(/available/i)).toBeInTheDocument();
    });
  });

  test('shows loading state initially', () => {
    renderDashboard();
    
    expect(screen.getByText(/loading/i) || document.querySelector('.loading')).toBeInTheDocument();
  });

  test('displays equipment list after loading', async () => {
    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText('Test Camera')).toBeInTheDocument();
      expect(screen.getByText('Test Laptop')).toBeInTheDocument();
    });
  });

  test('displays recent requests', async () => {
    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/recent requests/i) || screen.getByText(/my requests/i)).toBeInTheDocument();
    });
  });

  test('handles API errors gracefully', async () => {
    getEquipment.mockRejectedValue(new Error('API Error'));
    getRequests.mockRejectedValue(new Error('API Error'));
    
    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/error/i) || screen.getByText(/failed to load/i)).toBeInTheDocument();
    });
  });

  test('displays different content for admin users', async () => {
    // Mock admin user
    const useAuth = require('../context/AuthContext').useAuth;
    useAuth.mockReturnValue({
      user: { id: '1', username: 'admin', role: 'admin', name: 'Admin User' },
      token: 'mock-token',
      isAuthenticated: true,
    });

    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/admin/i) || screen.getByText(/manage/i)).toBeInTheDocument();
    });
  });

  test('shows quick action buttons', async () => {
    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/browse equipment/i) || 
             screen.getByText(/make request/i) || 
             screen.getByText(/view equipment/i)).toBeInTheDocument();
    });
  });

  test('displays user name in welcome message', async () => {
    renderDashboard();
    
    await waitFor(() => {
      expect(screen.getByText(/test user/i) || screen.getByText(/welcome/i)).toBeInTheDocument();
    });
  });
});
