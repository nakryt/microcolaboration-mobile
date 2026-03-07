import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Step1BasicInfo } from '../components/steps/Step1BasicInfo';

// Mock useCategories to avoid query provider requirement
jest.mock('../queries/useCategories', () => ({
  useCategories: () => ({
    data: [
      { id: 'cat-1', name: 'Кафе та ресторани', slug: 'cafe' },
      { id: 'cat-2', name: 'Роздрібна торгівля', slug: 'retail' },
    ],
    isLoading: false,
  }),
}));

const mockOnValidSubmit = jest.fn();

function renderStep(defaultValues?: Parameters<typeof Step1BasicInfo>[0]['defaultValues']) {
  const ref = React.createRef<{ submit: () => Promise<boolean> }>();
  const utils = render(
    <Step1BasicInfo ref={ref} onValidSubmit={mockOnValidSubmit} defaultValues={defaultValues} />,
  );
  return { ref, ...utils };
}

describe('Step1BasicInfo', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders name and description fields', () => {
    renderStep();
    expect(screen.getByPlaceholderText("Наприклад: Кав'ярня Арома")).toBeTruthy();
    expect(screen.getByPlaceholderText('Розкажіть більше про ваш бізнес...')).toBeTruthy();
  });

  it('shows char count for name field', () => {
    renderStep();
    expect(screen.getByText('0/200')).toBeTruthy();
  });

  it('updates char count as user types name', async () => {
    renderStep();
    const nameInput = screen.getByPlaceholderText("Наприклад: Кав'ярня Арома");
    fireEvent.changeText(nameInput, 'My Shop');
    await waitFor(() => {
      expect(screen.getByText('7/200')).toBeTruthy();
    });
  });

  it('shows validation error on empty name submit', async () => {
    const { ref } = renderStep();
    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(screen.getByText("Назва обовʼязкова")).toBeTruthy();
    });
  });

  it('returns false from submit when name is empty', async () => {
    const { ref } = renderStep();
    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(false);
    expect(mockOnValidSubmit).not.toHaveBeenCalled();
  });

  it('calls onValidSubmit with correct data when name is provided', async () => {
    const { ref } = renderStep();
    const nameInput = screen.getByPlaceholderText("Наприклад: Кав'ярня Арома");
    fireEvent.changeText(nameInput, "Моя кав'ярня");

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Моя кав'ярня" }),
      );
    });
  });

  it('prefills defaultValues', () => {
    renderStep({ name: 'Existing Business', description: 'Existing desc' });
    expect(screen.getByDisplayValue('Existing Business')).toBeTruthy();
    expect(screen.getByDisplayValue('Existing desc')).toBeTruthy();
  });

  it('shows char count for pre-filled name', () => {
    renderStep({ name: 'Test' });
    expect(screen.getByText('4/200')).toBeTruthy();
  });

  it('renders category selector button', () => {
    renderStep();
    expect(screen.getByRole('button', { name: 'Обрати категорію бізнесу' })).toBeTruthy();
  });

  it('returns true from submit with valid data', async () => {
    const { ref } = renderStep();
    const nameInput = screen.getByPlaceholderText("Наприклад: Кав'ярня Арома");
    fireEvent.changeText(nameInput, 'Valid Name');

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(true);
  });
});
