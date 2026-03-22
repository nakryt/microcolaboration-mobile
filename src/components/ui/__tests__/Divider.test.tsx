import React from 'react';
import { render } from '@testing-library/react-native';
import { Divider } from '../Divider';

describe('Divider', () => {
  it('renders horizontal divider by default', () => {
    const { getByTestId } = render(<Divider />);
    expect(getByTestId('divider-horizontal')).toBeTruthy();
  });

  it('renders label text when provided', () => {
    const { getByTestId } = render(<Divider testID="div" label="OR" />);
    expect(getByTestId('div-text')).toBeTruthy();
  });

  it('does not render label variant when no label provided', () => {
    const { queryByTestId } = render(<Divider />);
    expect(queryByTestId('divider-label')).toBeNull();
  });

  it('renders vertical orientation', () => {
    const { getByTestId } = render(<Divider orientation="vertical" />);
    expect(getByTestId('divider-vertical')).toBeTruthy();
  });
});
