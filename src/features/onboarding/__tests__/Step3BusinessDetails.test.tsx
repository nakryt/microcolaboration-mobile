import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Step3BusinessDetails } from '../components/steps/Step3BusinessDetails';

// ─── Tests ────────────────────────────────────────────────────────────────────

const mockOnValidSubmit = jest.fn();

function renderStep(defaultValues?: Parameters<typeof Step3BusinessDetails>[0]['defaultValues']) {
  const ref = React.createRef<{ submit: () => Promise<boolean> }>();
  const utils = render(
    <Step3BusinessDetails ref={ref} onValidSubmit={mockOnValidSubmit} defaultValues={defaultValues} />,
  );
  return { ref, ...utils };
}

describe('Step3BusinessDetails', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders all four price range options', () => {
    renderStep();
    expect(screen.getByTestId('button-price-range-budget')).toBeTruthy();
    expect(screen.getByTestId('button-price-range-mid')).toBeTruthy();
    expect(screen.getByTestId('button-price-range-premium')).toBeTruthy();
    expect(screen.getByTestId('button-price-range-luxury')).toBeTruthy();
  });

  it('renders all six audience size options', () => {
    renderStep();
    expect(screen.getByTestId('button-audience-size-1-10')).toBeTruthy();
    expect(screen.getByTestId('button-audience-size-10-50')).toBeTruthy();
    expect(screen.getByTestId('button-audience-size-50-100')).toBeTruthy();
    expect(screen.getByTestId('button-audience-size-100-500')).toBeTruthy();
    expect(screen.getByTestId('button-audience-size-500-1000')).toBeTruthy();
    expect(screen.getByTestId('button-audience-size-1000+')).toBeTruthy();
  });

  it('returns true from submit with no fields filled (all optional)', async () => {
    const { ref } = renderStep();
    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(true);
    expect(mockOnValidSubmit).toHaveBeenCalledWith({});
  });

  it('calls onValidSubmit with priceRange when selected', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByTestId('button-price-range-premium'));

    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ priceRange: 'premium' }),
      );
    });
  });

  it('pressing selected price range deselects it', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByTestId('button-price-range-budget'));
    fireEvent.press(screen.getByTestId('button-price-range-budget')); // deselect

    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.not.objectContaining({ priceRange: 'budget' }),
      );
    });
  });

  it('prefills defaultValues — selected price range button is visible', () => {
    renderStep({ priceRange: 'luxury' });
    expect(screen.getByTestId('button-price-range-luxury')).toBeTruthy();
  });

  it('calls onValidSubmit with audienceSize when selected', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByTestId('button-audience-size-10-50'));

    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ audienceSize: '10-50' }),
      );
    });
  });
});
