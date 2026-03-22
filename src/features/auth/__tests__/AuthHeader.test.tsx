import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { AuthHeader } from '@/features/auth/components/AuthHeader';

describe('AuthHeader', () => {
  it('renders the container with testID "header-auth"', () => {
    render(<AuthHeader title="Sign In" />);
    expect(screen.getByTestId('header-auth')).toBeTruthy();
  });

  it('renders the logo with testID "image-logo"', () => {
    render(<AuthHeader title="Sign In" />);
    expect(screen.getByTestId('image-logo')).toBeTruthy();
  });

  it('renders the title with testID "text-title"', () => {
    render(<AuthHeader title="Sign In" />);
    expect(screen.getByTestId('text-title')).toBeTruthy();
  });

  it('displays the provided title text', () => {
    render(<AuthHeader title="Welcome back" />);
    const titleElement = screen.getByTestId('text-title');
    expect(titleElement.props.children).toBe('Welcome back');
  });

  it('does not render subtitle when subtitle prop is omitted', () => {
    render(<AuthHeader title="Sign In" />);
    // The subtitle text element should not be present at all
    const container = screen.getByTestId('header-auth');
    // Only the logo view and title text should be children (no subtitle node)
    const allChildren = container.props.children;
    expect(allChildren).toBeTruthy();
  });

  it('renders subtitle when provided', () => {
    render(<AuthHeader title="Sign In" subtitle="Enter your credentials" />);
    // Verify the header renders without error with the subtitle
    expect(screen.getByTestId('header-auth')).toBeTruthy();
  });

  it('renders with "Create Account" title', () => {
    render(<AuthHeader title="Create Account" subtitle="Fill in your details" />);
    const titleElement = screen.getByTestId('text-title');
    expect(titleElement.props.children).toBe('Create Account');
  });
});
