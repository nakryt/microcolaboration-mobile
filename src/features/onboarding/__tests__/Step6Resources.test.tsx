import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Step6Resources } from '../components/steps/Step6Resources';

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.View = require('react-native').View;
  return Reanimated;
});

jest.mock('../queries/useResourceTypes', () => ({
  useResourceTypes: () => ({
    data: [
      { id: 'res-1', nameUk: 'Зал', nameEn: 'Hall', icon: '🏛️' },
      { id: 'res-2', nameUk: 'Обладнання', nameEn: 'Equipment', icon: '🔧' },
      { id: 'res-3', nameUk: 'Персонал', nameEn: 'Staff', icon: null },
    ],
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  }),
}));

const mockOnValidSubmit = jest.fn();

function renderStep(defaultValues?: Parameters<typeof Step6Resources>[0]['defaultValues']) {
  const ref = React.createRef<{ submit: () => Promise<boolean> }>();
  const utils = render(
    <Step6Resources ref={ref} onValidSubmit={mockOnValidSubmit} defaultValues={defaultValues} />,
  );
  return { ref, ...utils };
}

describe('Step6Resources', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders title and subtitle', () => {
    renderStep();
    expect(screen.getByText('Ресурси')).toBeTruthy();
    expect(screen.getByText('Оберіть хоча б один ресурс вашого бізнесу')).toBeTruthy();
  });

  it('renders resource type chips from mocked data', () => {
    renderStep();
    expect(screen.getByText('Зал')).toBeTruthy();
    expect(screen.getByText('Обладнання')).toBeTruthy();
    expect(screen.getByText('Персонал')).toBeTruthy();
  });

  it('renders chip icons when present', () => {
    renderStep();
    expect(screen.getByText('🏛️')).toBeTruthy();
    expect(screen.getByText('🔧')).toBeTruthy();
  });

  it('shows validation error on submit with no resources selected', async () => {
    const { ref } = renderStep();
    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(screen.getByText('Оберіть хоча б один ресурс')).toBeTruthy();
    });
  });

  it('returns false from submit when no resource is selected', async () => {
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
    const chip = screen.getByRole('checkbox', { name: 'Зал' });
    fireEvent.press(chip);
    expect(chip.props.accessibilityState.checked).toBe(true);
  });

  it('deselects a chip when pressed a second time', () => {
    renderStep();
    const chip = screen.getByRole('checkbox', { name: 'Зал' });
    fireEvent.press(chip);
    fireEvent.press(chip);
    expect(chip.props.accessibilityState.checked).toBe(false);
  });

  it('can select multiple resource type chips', () => {
    renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Персонал' }));
    expect(screen.getByRole('checkbox', { name: 'Зал' }).props.accessibilityState.checked).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Персонал' }).props.accessibilityState.checked).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Обладнання' }).props.accessibilityState.checked).toBe(false);
  });

  it('returns true from submit when at least one resource is selected', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(true);
  });

  it('calls onValidSubmit with selected resourceTypeIds', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Обладнання' }));

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          resourceTypeIds: ['res-1', 'res-2'],
        }),
      );
    });
  });

  it('shows configure accordion button after selecting a resource', () => {
    renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    expect(screen.getByRole('button', { name: 'Налаштувати ресурс: Зал' })).toBeTruthy();
  });

  it('removes configure accordion when resource is deselected', () => {
    renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    expect(screen.getByRole('button', { name: 'Налаштувати ресурс: Зал' })).toBeTruthy();

    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    expect(screen.queryByRole('button', { name: 'Налаштувати ресурс: Зал' })).toBeNull();
  });

  it('expands resource accordion on button press and shows detail fields', async () => {
    renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    const configBtn = screen.getByRole('button', { name: 'Налаштувати ресурс: Зал' });

    expect(configBtn.props.accessibilityState.expanded).toBe(false);
    fireEvent.press(configBtn);

    await waitFor(() => {
      expect(screen.getByText("Назва (необов'язково)")).toBeTruthy();
      expect(screen.getByText("Опис (необов'язково)")).toBeTruthy();
      expect(screen.getByText('Кількість')).toBeTruthy();
      expect(screen.getByText('Одиниця')).toBeTruthy();
    });
  });

  it('collapses resource accordion on second button press', async () => {
    renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    const configBtn = screen.getByRole('button', { name: 'Налаштувати ресурс: Зал' });

    fireEvent.press(configBtn);
    await waitFor(() => {
      expect(screen.getByText("Назва (необов'язково)")).toBeTruthy();
    });

    fireEvent.press(configBtn);
    await waitFor(() => {
      expect(screen.queryByText("Назва (необов'язково)")).toBeNull();
    });
  });

  it('submits with default resource title (type name) when accordion not expanded', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          resourceTypeIds: ['res-1'],
          resources: expect.arrayContaining([
            expect.objectContaining({ resourceTypeId: 'res-1', title: 'Зал' }),
          ]),
        }),
      );
    });
  });

  it('accepts custom resource name input in accordion and includes it in submission', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    fireEvent.press(screen.getByRole('button', { name: 'Налаштувати ресурс: Зал' }));

    await waitFor(() => {
      expect(screen.getByTestId('input-resource-0-title')).toBeTruthy(); // ensure expanded
    });

    const nameInput = screen.getByTestId('input-resource-0-title');
    fireEvent.changeText(nameInput, 'Мій великий зал');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          resources: expect.arrayContaining([
            expect.objectContaining({ title: 'Мій великий зал' }),
          ]),
        }),
      );
    });
  });

  it('accepts resource description, quantity, and unit', async () => {
    const { ref } = renderStep();
    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));
    fireEvent.press(screen.getByRole('button', { name: 'Налаштувати ресурс: Зал' }));

    await waitFor(() => {
      expect(screen.getByTestId('input-resource-0-description')).toBeTruthy();
    });

    fireEvent.changeText(screen.getByTestId('input-resource-0-description'), 'Великий зал на 100 місць');
    fireEvent.changeText(screen.getByTestId('input-resource-0-quantity'), '1');
    fireEvent.changeText(screen.getByTestId('input-resource-0-unit'), 'шт');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          resources: expect.arrayContaining([
            expect.objectContaining({
              description: 'Великий зал на 100 місць',
              quantity: 1,
              unit: 'шт',
            }),
          ]),
        }),
      );
    });
  });

  it('clears validation error after selecting a resource', async () => {
    const { ref } = renderStep();

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(screen.getByText('Оберіть хоча б один ресурс')).toBeTruthy();
    });

    fireEvent.press(screen.getByRole('checkbox', { name: 'Зал' }));

    await waitFor(() => {
      expect(screen.queryByText('Оберіть хоча б один ресурс')).toBeNull();
    });
  });

  it('prefills selected chips from defaultValues', () => {
    renderStep({
      resourceTypeIds: ['res-2'],
      resources: [{ resourceTypeId: 'res-2', title: 'Моє обладнання' }],
    });
    expect(screen.getByRole('checkbox', { name: 'Обладнання' }).props.accessibilityState.checked).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Зал' }).props.accessibilityState.checked).toBe(false);
  });

  it('submits prefilled defaultValues without modification', async () => {
    const { ref } = renderStep({
      resourceTypeIds: ['res-1', 'res-3'],
      resources: [
        { resourceTypeId: 'res-1', title: 'Зал' },
        { resourceTypeId: 'res-3', title: 'Команда' },
      ],
    });

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });

    expect(result).toBe(true);
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          resourceTypeIds: ['res-1', 'res-3'],
        }),
      );
    });
  });
});

describe('Step6Resources — loading state', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('renders skeleton placeholders while loading', async () => {
    jest.doMock('../queries/useResourceTypes', () => ({
      useResourceTypes: () => ({
        data: undefined,
        isLoading: true,
        isError: false,
        refetch: jest.fn(),
      }),
    }));
    const { Step6Resources: Step6Loading } = await import('../components/steps/Step6Resources');
    const ref = React.createRef<{ submit: () => Promise<boolean> }>();
    render(<Step6Loading ref={ref} onValidSubmit={mockOnValidSubmit} />);
    // Skeleton components rendered — no resource chips visible
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});

describe('Step6Resources — error state', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('shows error message and retry button when loading fails', async () => {
    const mockRefetch = jest.fn();
    jest.doMock('../queries/useResourceTypes', () => ({
      useResourceTypes: () => ({
        data: undefined,
        isLoading: false,
        isError: true,
        refetch: mockRefetch,
      }),
    }));
    const { Step6Resources: Step6Error } = await import('../components/steps/Step6Resources');
    const ref = React.createRef<{ submit: () => Promise<boolean> }>();
    render(<Step6Error ref={ref} onValidSubmit={mockOnValidSubmit} />);

    expect(screen.getByText('Не вдалося завантажити типи ресурсів')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Спробувати знову' })).toBeTruthy();
  });

  it('calls refetch when retry button is pressed', async () => {
    const mockRefetch = jest.fn();
    jest.doMock('../queries/useResourceTypes', () => ({
      useResourceTypes: () => ({
        data: undefined,
        isLoading: false,
        isError: true,
        refetch: mockRefetch,
      }),
    }));
    const { Step6Resources: Step6Error } = await import('../components/steps/Step6Resources');
    const ref = React.createRef<{ submit: () => Promise<boolean> }>();
    render(<Step6Error ref={ref} onValidSubmit={mockOnValidSubmit} />);

    fireEvent.press(screen.getByRole('button', { name: 'Спробувати знову' }));
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });
});
