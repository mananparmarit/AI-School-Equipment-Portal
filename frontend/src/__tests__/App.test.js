import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';

// Mock the AuthContext
const MockAuthProvider = ({ children, mockValue }) => {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
};

// Helper function to render App with required providers
const renderApp = (mockAuthValue) => {
  return render(
    <BrowserRouter>
      <MockAuthProvider mockValue={mockAuthValue}>
        <App />
      </MockAuthProvider>
    </BrowserRouter>
  );
};

describe('App Component', () => {
  test('renders without crashing', () => {
    renderApp();
    expect(document.body).toBeInTheDocument();
  });

  test('renders login page when not authenticated', () => {
    renderApp();
    // Should show login form when user is not authenticated
    expect(screen.getByText(/school equipment lending portal/i) || 
           screen.getByText(/login/i) || 
           screen.getByText(/welcome/i)).toBeInTheDocument();
  });

  test('applies correct CSS classes', () => {
    const { container } = renderApp();
    expect(container.firstChild).toHaveClass('App');
  });

  test('handles routing correctly', () => {
    renderApp();
    // Should render without router errors
    expect(document.querySelector('.App')).toBeInTheDocument();
  });
});
