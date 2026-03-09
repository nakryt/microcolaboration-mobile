import React from 'react';
import { render } from '@testing-library/react-native';
import { Divider } from '../Divider';

describe('Divider', () => {
  it('renders horizontal divider by default', () => {
    const { toJSON } = render(<Divider />);
    expect(toJSON()).toBeTruthy();
  });

  it('renders label text when provided', () => {
    const { getByText } = render(<Divider label="OR" />);
    expect(getByText('OR')).toBeTruthy();
  });

  it('does not render label when not provided', () => {
    const { queryByText } = render(<Divider />);
    expect(queryByText('OR')).toBeNull();
  });

  it('renders vertical orientation', () => {
    const { toJSON } = render(<Divider orientation="vertical" />);
    expect(toJSON()).toBeTruthy();
  });
});
