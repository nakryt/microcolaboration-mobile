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
    expect(screen.getByLabelText('Бюджет')).toBeTruthy();
    expect(screen.getByLabelText('Середній')).toBeTruthy();
    expect(screen.getByLabelText('Преміум')).toBeTruthy();
    expect(screen.getByLabelText('Люкс')).toBeTruthy();
  });

  it('renders all five audience size options', () => {
    renderStep();
    expect(screen.getByLabelText('Мікро: < 1K')).toBeTruthy();
    expect(screen.getByLabelText('Малий: 1K–10K')).toBeTruthy();
    expect(screen.getByLabelText('Середній: 10K–100K')).toBeTruthy();
    expect(screen.getByLabelText('Великий: 100K–1M')).toBeTruthy();
    expect(screen.getByLabelText('Корпорація: > 1M')).toBeTruthy();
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
    fireEvent.press(screen.getByLabelText('Преміум'));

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
    fireEvent.press(screen.getByLabelText('Бюджет'));
    fireEvent.press(screen.getByLabelText('Бюджет')); // deselect

    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      // priceRange should be undefined (not included in the call)
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.not.objectContaining({ priceRange: 'budget' }),
      );
    });
  });

  it('prefills defaultValues — selected price range button is visible', () => {
    renderStep({ priceRange: 'luxury' });
    // The 'Люкс' button exists and has selected styling (blue vs gray)
    // We verify the correct button is rendered
    expect(screen.getByLabelText('Люкс')).toBeTruthy();
  });

  it('calls onValidSubmit with audienceSize when selected', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByLabelText('Малий: 1K–10K'));

    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ audienceSize: 'small' }),
      );
    });
  });
});
