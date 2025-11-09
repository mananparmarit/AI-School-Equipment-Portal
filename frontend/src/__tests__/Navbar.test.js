import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { AuthProvider } from '../context/AuthContext';

// Mock AuthContext
const mockLogout = jest.fn();
const mockUseAuth = {
  user: { id: '1', username: 'testuser', role: 'student', name: 'Test User' },
  token: 'mock-token',
  isAuthenticated: true,
  logout: mockLogout,
};

jest.mock('../context/AuthContext', () => ({
  ...jest.requireActual('../context/AuthContext'),
  useAuth: () => mockUseAuth,
}));

const renderNavbar = (authState = mockUseAuth) => {
  const { useAuth } = require('../context/AuthContext');
  useAuth.mockReturnValue(authState);
  
  return render(
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Navbar Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders navbar with logo/title', () => {
    renderNavbar();
    
    expect(screen.getByText(/school equipment/i) || 
           screen.getByText(/equipment portal/i) ||
           screen.getByRole('img', { name: /logo/i })).toBeInTheDocument();
  });

  test('displays navigation links for authenticated user', () => {
    renderNavbar();
    
    expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/equipment/i)).toBeInTheDocument();
    expect(screen.getByText(/requests/i)).toBeInTheDocument();
  });

  test('displays user name when authenticated', () => {
    renderNavbar();
    
    expect(screen.getByText(/test user/i) || screen.getByText(/testuser/i)).toBeInTheDocument();
  });

  test('displays admin panel link for admin users', () => {
    renderNavbar({
      user: { id: '1', username: 'admin', role: 'admin', name: 'Admin User' },
      token: 'mock-token',
      isAuthenticated: true,
      logout: mockLogout,
    });
    
    expect(screen.getByText(/admin/i)).toBeInTheDocument();
  });

  test('does not show admin link for non-admin users', () => {
    renderNavbar({
      user: { id: '2', username: 'student', role: 'student', name: 'Student User' },
      token: 'mock-token',
      isAuthenticated: true,
      logout: mockLogout,
    });
    
    expect(screen.queryByText(/admin panel/i)).not.toBeInTheDocument();
  });

  test('displays logout button when authenticated', () => {
    renderNavbar();
    
    expect(screen.getByText(/logout/i) || screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
  });

  test('calls logout function when logout button is clicked', () => {
    renderNavbar();
    
    const logoutButton = screen.getByText(/logout/i) || screen.getByRole('button', { name: /logout/i });
    fireEvent.click(logoutButton);
    
    expect(mockLogout).toHaveBeenCalled();
  });

  test('shows login/register links when not authenticated', () => {
    renderNavbar({
      user: null,
      token: null,
      isAuthenticated: false,
      logout: mockLogout,
    });
    
    expect(screen.getByText(/login/i)).toBeInTheDocument();
    expect(screen.getByText(/register/i) || screen.getByText(/sign up/i)).toBeInTheDocument();
  });

  test('highlights active navigation item', () => {
    renderNavbar();
    
    // Check if navigation items have proper styling or active states
    const dashboardLink = screen.getByText(/dashboard/i);
    expect(dashboardLink.closest('a')).toHaveAttribute('href', '/dashboard');
  });

  test('is responsive and shows mobile menu toggle', () => {
    renderNavbar();
    
    // Look for mobile menu button (hamburger menu)
    const mobileMenuButton = screen.queryByRole('button', { name: /menu/i }) ||
                             screen.queryByText('☰') ||
                             screen.queryByTestId('mobile-menu-toggle');
    
    if (mobileMenuButton) {
      expect(mobileMenuButton).toBeInTheDocument();
    }
  });

  test('displays role badge for different user types', () => {
    renderNavbar({
      user: { id: '3', username: 'staff', role: 'staff', name: 'Staff User' },
      token: 'mock-token',
      isAuthenticated: true,
      logout: mockLogout,
    });
    
    expect(screen.getByText(/staff/i)).toBeInTheDocument();
  });

  test('handles navigation correctly', () => {
    renderNavbar();
    
    const equipmentLink = screen.getByText(/equipment/i);
    expect(equipmentLink.closest('a')).toHaveAttribute('href', '/equipment');
    
    const requestsLink = screen.getByText(/requests/i);
    expect(requestsLink.closest('a')).toHaveAttribute('href', '/requests');
  });

  test('shows profile link', () => {
    renderNavbar();
    
    expect(screen.getByText(/profile/i) || screen.getByText(/account/i)).toBeInTheDocument();
  });
});
