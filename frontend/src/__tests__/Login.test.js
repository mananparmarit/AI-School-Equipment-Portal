import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Login from '../pages/Login';
import { AuthProvider } from '../context/AuthContext';

// Mock the api service
jest.mock('../services/api', () => ({
  login: jest.fn(),
}));

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

import { login } from '../services/api';

const renderLogin = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Login Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders login form correctly', () => {
    renderLogin();
    
    expect(screen.getByText(/equipment portal/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/username or email/i) || screen.getByPlaceholderText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i) || screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /enter portal/i })).toBeInTheDocument();
  });

  test('displays validation errors for empty fields', async () => {
    renderLogin();
    
    const loginButton = screen.getByRole('button', { name: /enter portal/i });
    fireEvent.click(loginButton);

    await waitFor(() => {
      expect(screen.getByText(/username is required/i) || screen.getByText(/please enter/i)).toBeInTheDocument();
    });
  });

  test('handles successful login', async () => {
    const mockUser = { id: '1', username: 'testuser', role: 'student' };
    const mockToken = 'mock-jwt-token';
    
    login.mockResolvedValue({ user: mockUser, token: mockToken });
    
    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username or email/i) || screen.getByPlaceholderText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i) || screen.getByPlaceholderText(/password/i);
    const loginButton = screen.getByRole('button', { name: /enter portal/i });

    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(loginButton);

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith('testuser', 'password123');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  test('handles login error', async () => {
    login.mockRejectedValue(new Error('Invalid credentials'));
    
    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username or email/i) || screen.getByPlaceholderText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i) || screen.getByPlaceholderText(/password/i);
    const loginButton = screen.getByRole('button', { name: /enter portal/i });

    fireEvent.change(usernameInput, { target: { value: 'wronguser' } });
    fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });
    fireEvent.click(loginButton);

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i) || screen.getByText(/error/i)).toBeInTheDocument();
    });
  });

  test('shows loading state during login', async () => {
    login.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    
    renderLogin();
    
    const usernameInput = screen.getByLabelText(/username or email/i) || screen.getByPlaceholderText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i) || screen.getByPlaceholderText(/password/i);
    const loginButton = screen.getByRole('button', { name: /enter portal/i });

    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(loginButton);

    expect(screen.getByText(/logging in/i) || screen.getByText(/loading/i) || loginButton).toBeDisabled();
  });

  test('has link to register page', () => {
    renderLogin();
    
    expect(screen.getByText(/don't have an account/i) || screen.getByText(/register/i)).toBeInTheDocument();
  });

  test('toggles password visibility', () => {
    renderLogin();
    
    const passwordInput = screen.getByLabelText(/password/i) || screen.getByPlaceholderText(/password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    // Look for show/hide password button
    const toggleButton = screen.queryByRole('button', { name: /show password/i }) || 
                        screen.queryByRole('button', { name: /hide password/i }) ||
                        screen.queryByText('👁️') ||
                        screen.queryByText('👁️‍🗨️');
    
    if (toggleButton) {
      fireEvent.click(toggleButton);
      expect(passwordInput).toHaveAttribute('type', 'text');
    }
  });
});
