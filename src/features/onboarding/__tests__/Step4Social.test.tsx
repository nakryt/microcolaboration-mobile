import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Step4Social } from '../components/steps/Step4Social';

const mockOnValidSubmit = jest.fn();

function renderStep(defaultValues?: Parameters<typeof Step4Social>[0]['defaultValues']) {
  const ref = React.createRef<{ submit: () => Promise<boolean> }>();
  const utils = render(
    <Step4Social ref={ref} onValidSubmit={mockOnValidSubmit} defaultValues={defaultValues} />,
  );
  return { ref, ...utils };
}

describe('Step4Social', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders title and subtitle', () => {
    renderStep();
    expect(screen.getByText('Соціальні мережі')).toBeTruthy();
    expect(screen.getByText('Додайте ваші соціальні мережі')).toBeTruthy();
  });

  it('renders all four fields', () => {
    renderStep();
    expect(screen.getByTestId('input-instagram-handle')).toBeTruthy();
    expect(screen.getByTestId('input-instagram-followers')).toBeTruthy();
    expect(screen.getByTestId('input-website')).toBeTruthy();
    expect(screen.getByTestId('input-phone')).toBeTruthy();
  });

  it('renders the @ prefix for instagram handle field', () => {
    renderStep();
    expect(screen.getByText('@')).toBeTruthy();
  });

  it('renders field labels', () => {
    renderStep();
    expect(screen.getByText('Instagram')).toBeTruthy();
    expect(screen.getByText('Кількість підписників')).toBeTruthy();
    expect(screen.getByText('Вебсайт')).toBeTruthy();
    expect(screen.getByText('Телефон')).toBeTruthy();
  });

  it('returns true from submit when all fields are empty (all optional)', async () => {
    const { ref } = renderStep();
    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(true);
  });

  it('calls onValidSubmit with empty data when submitted with no input', async () => {
    const { ref } = renderStep();
    await act(async () => {
      await ref.current?.submit();
    });
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          instagramHandle: '',
          website: '',
          phone: '',
        }),
      );
    });
  });

  it('accepts a valid instagram handle and submits', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-instagram-handle'), 'mybusiness_123');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ instagramHandle: 'mybusiness_123' }),
      );
    });
  });

  it('shows validation error for invalid instagram handle', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-instagram-handle'), 'invalid handle with spaces!!');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(screen.getByText('Невалідний Instagram handle')).toBeTruthy();
    });
    expect(mockOnValidSubmit).not.toHaveBeenCalled();
  });

  it('returns false from submit when instagram handle is invalid', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-instagram-handle'), 'bad handle!!');

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(false);
  });

  it('accepts a numeric follower count', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-instagram-followers'), '5000');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ instagramFollowers: 5000 }),
      );
    });
  });

  it('treats non-numeric follower input as undefined', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-instagram-followers'), 'abc');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ instagramFollowers: undefined }),
      );
    });
  });

  it('accepts a valid website URL and submits', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-website'), 'https://myshop.com');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ website: 'https://myshop.com' }),
      );
    });
  });

  it('shows validation error for invalid website URL', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-website'), 'not-a-url');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(screen.getByText('Невалідний URL')).toBeTruthy();
    });
    expect(mockOnValidSubmit).not.toHaveBeenCalled();
  });

  it('accepts a valid phone number and submits', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-phone'), '+380501234567');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ phone: '+380501234567' }),
      );
    });
  });

  it('shows validation error for invalid phone number', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-phone'), '123');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(screen.getByText('Невалідний номер телефону')).toBeTruthy();
    });
    expect(mockOnValidSubmit).not.toHaveBeenCalled();
  });

  it('prefills all fields from defaultValues', () => {
    renderStep({
      instagramHandle: 'myhandle',
      instagramFollowers: 2500,
      website: 'https://example.com',
      phone: '+380501234567',
    });
    expect(screen.getByDisplayValue('myhandle')).toBeTruthy();
    expect(screen.getByDisplayValue('2500')).toBeTruthy();
    expect(screen.getByDisplayValue('https://example.com')).toBeTruthy();
    expect(screen.getByDisplayValue('+380501234567')).toBeTruthy();
  });

  it('submits prefilled defaultValues without modification', async () => {
    const { ref } = renderStep({
      instagramHandle: 'mybiz',
      instagramFollowers: 100,
      website: 'https://mybiz.ua',
      phone: '+380671234567',
    });

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });

    expect(result).toBe(true);
    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          instagramHandle: 'mybiz',
          instagramFollowers: 100,
          website: 'https://mybiz.ua',
          phone: '+380671234567',
        }),
      );
    });
  });

  it('accepts all fields simultaneously and calls onValidSubmit once', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByTestId('input-instagram-handle'), 'validuser');
    fireEvent.changeText(screen.getByTestId('input-instagram-followers'), '999');
    fireEvent.changeText(screen.getByTestId('input-website'), 'https://valid.com');
    fireEvent.changeText(screen.getByTestId('input-phone'), '+380441234567');

    await act(async () => {
      await ref.current?.submit();
    });

    await waitFor(() => {
      expect(mockOnValidSubmit).toHaveBeenCalledTimes(1);
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          instagramHandle: 'validuser',
          instagramFollowers: 999,
          website: 'https://valid.com',
          phone: '+380441234567',
        }),
      );
    });
  });
});
