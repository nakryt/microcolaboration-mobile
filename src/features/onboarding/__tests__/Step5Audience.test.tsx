import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Step5Audience } from '../components/steps/Step5Audience';

jest.mock('../queries/useAudienceTypes', () => ({
  useAudienceTypes: () => ({
    data: [
      { id: 'aud-1', nameUk: 'Молодь', nameEn: 'Youth', icon: '🧑' },
      { id: 'aud-2', nameUk: 'Сім`ї', nameEn: 'Families', icon: '👨‍👩‍👧' },
      { id: 'aud-3', nameUk: 'Бізнес', nameEn: 'Business', icon: null },
    ],
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  }),
}));

const mockOnValidSubmit = jest.fn();

function renderStep(defaultValues?: Parameters<typeof Step5Audience>[0]['defaultValues']) {
  const ref = React.createRef<{ submit: () => Promise<boolean> }>();
  const utils = render(
    <Step5Audience ref={ref} onValidSubmit={mockOnValidSubmit} defaultValues={defaultValues} />,
  );
  return { ref, ...utils };
}

describe('Step5Audience', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders title and subtitle', () => {
    renderStep();
    expect(screen.getByText('Тип аудиторії')).toBeTruthy();
    expect(screen.getByText('Оберіть хоча б один тип вашої аудиторії')).toBeTruthy();
  });

  it('renders audience type chips from mocked data', () => {
    renderStep();
    expect(screen.getByText('Молодь')).toBeTruthy();
    expect(screen.getByText('Сім`ї')).toBeTruthy();
    expect(screen.getByText('Бізнес')).toBeTruthy();
  });

  it('renders chip icons when present', () => {
    renderStep();
    expect(screen.getByText('🧑')).toBeTruthy();
    expect(screen.getByText('👨‍👩‍👧')).toBeTruthy();
  });

  it('shows validation error on submit with no audience types selected', async () => {
    const { ref } = renderStep();
    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(screen.getByText('Оберіть хоча б один тип аудиторії')).toBeTruthy();
    });
  });

  it('returns false from submit when no audience type is selected', async () => {
    const { ref } = renderStep();
    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(false);
    expect(mockOnValidSubmit).not.toHaveBeenCalled();
  });

  it('selects a chip when pressed', () => {
    renderStep();
    const chip = screen.getByRole('checkbox', { name: 'Молодь' });
    fireEvent.press(chip);
    expect(chip.props.accessibilityState.checked).toBe(true);
  });

  it('deselects a chip when pressed a second time', () => {
    renderStep();
    const chip = screen.getByRole('checkbox', { name: 'Молодь' });
    fireEvent.press(chip);
    fireEvent.press(chip);
    expect(chip.props.accessibilityState.checked).toBe(false);
  });

  it('can select multiple audience type chips', () => {
    renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Молодь' }));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Бізнес' }));
    expect(screen.getByRole('checkbox', { name: 'Молодь' }).props.accessibilityState.checked).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Бізнес' }).props.accessibilityState.checked).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Сім`ї' }).props.accessibilityState.checked).toBe(false);
  });

  it('returns true from submit when at least one audience type is selected', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Молодь' }));

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(true);
  });

  it('calls onValidSubmit with selected audienceTypeIds', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Молодь' }));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Бізнес' }));

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith({
        audienceTypeIds: ['aud-1', 'aud-3'],
      });
    });
  });

  it('prefills selected chips from defaultValues', () => {
    renderStep({ audienceTypeIds: ['aud-2'] });
    expect(screen.getByRole('checkbox', { name: 'Сім`ї' }).props.accessibilityState.checked).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Молодь' }).props.accessibilityState.checked).toBe(false);
  });

  it('submits prefilled defaultValues without modification', async () => {
    const { ref } = renderStep({ audienceTypeIds: ['aud-1', 'aud-2'] });

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });

    expect(result).toBe(true);
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith({ audienceTypeIds: ['aud-1', 'aud-2'] });
    });
  });

  it('clears validation error after selecting a type', async () => {
    const { ref } = renderStep();

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(screen.getByText('Оберіть хоча б один тип аудиторії')).toBeTruthy();
    });

    fireEvent.press(screen.getByRole('checkbox', { name: 'Молодь' }));

    await waitFor(() => {
      expect(screen.queryByText('Оберіть хоча б один тип аудиторії')).toBeNull();
    });
  });
});

describe('Step5Audience — loading state', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('renders skeleton placeholders while loading', async () => {
    jest.doMock('../queries/useAudienceTypes', () => ({
      useAudienceTypes: () => ({
        data: undefined,
        isLoading: true,
        isError: false,
        refetch: jest.fn(),
      }),
    }));
    const { Step5Audience: Step5Loading } = await import('../components/steps/Step5Audience');
    const ref = React.createRef<{ submit: () => Promise<boolean> }>();
    render(<Step5Loading ref={ref} onValidSubmit={mockOnValidSubmit} />);
    // Skeleton components are rendered — no audience chips visible
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});

describe('Step5Audience — error state', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('shows error message and retry button when loading fails', async () => {
    const mockRefetch = jest.fn();
    jest.doMock('../queries/useAudienceTypes', () => ({
      useAudienceTypes: () => ({
        data: undefined,
        isLoading: false,
        isError: true,
        refetch: mockRefetch,
      }),
    }));
    const { Step5Audience: Step5Error } = await import('../components/steps/Step5Audience');
    const ref = React.createRef<{ submit: () => Promise<boolean> }>();
    render(<Step5Error ref={ref} onValidSubmit={mockOnValidSubmit} />);

    expect(screen.getByText('Не вдалося завантажити типи аудиторії')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Спробувати знову' })).toBeTruthy();
  });

  it('calls refetch when retry button is pressed', async () => {
    const mockRefetch = jest.fn();
    jest.doMock('../queries/useAudienceTypes', () => ({
      useAudienceTypes: () => ({
        data: undefined,
        isLoading: false,
        isError: true,
        refetch: mockRefetch,
      }),
    }));
    const { Step5Audience: Step5Error } = await import('../components/steps/Step5Audience');
    const ref = React.createRef<{ submit: () => Promise<boolean> }>();
    render(<Step5Error ref={ref} onValidSubmit={mockOnValidSubmit} />);

    fireEvent.press(screen.getByRole('button', { name: 'Спробувати знову' }));
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });
});
