import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Step7Verification } from '../components/steps/Step7Verification';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockPlaces = [
  { placeId: 'place-1', name: 'Кафе Аромат', address: 'вул. Хрещатик 1, Київ' },
  { placeId: 'place-2', name: 'Ресторан Смак', address: 'вул. Шевченка 10, Київ' },
];

jest.mock('../queries/usePlacesSearch', () => ({
  usePlacesSearch: ({ query }: { query: string }) => ({
    data: query.length >= 2 ? mockPlaces : [],
    isFetching: false,
  }),
}));

const mockSetStepData = jest.fn();
jest.mock('../stores/useOnboardingStore', () => ({
  useOnboardingStore: (selector?: (s: object) => unknown) => {
    const store = {
      step2: { latitude: 50.45, longitude: 30.52 },
      setStepData: mockSetStepData,
    };
    return selector ? selector(store) : store;
  },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

const defaultProps = {
  onSkip: jest.fn(),
  onVerified: jest.fn(),
};

function renderStep() {
  const ref = React.createRef<{ submit: () => Promise<boolean> }>();
  const utils = render(
    <Step7Verification ref={ref} {...defaultProps} />,
    { wrapper: Wrapper },
  );
  return { ref, ...utils };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Step7Verification', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders the search input', () => {
    renderStep();
    // The accessibilityLabel on the TextInput is t('onboarding.step7.searchPlaceholder')
    expect(screen.getByLabelText('Пошук вашого бізнесу в Google...')).toBeTruthy();
  });

  it('renders the skip button', () => {
    renderStep();
    expect(screen.getByLabelText('Пропустити')).toBeTruthy();
  });

  it('calls onSkip when skip button is pressed', () => {
    renderStep();
    fireEvent.press(screen.getByLabelText('Пропустити'));
    expect(defaultProps.onSkip).toHaveBeenCalledTimes(1);
  });

  it('shows search results when query has 2+ chars', async () => {
    renderStep();
    fireEvent.changeText(screen.getByLabelText('Пошук вашого бізнесу в Google...'), 'Ка');
    await waitFor(() => {
      expect(screen.getByLabelText('Кафе Аромат, вул. Хрещатик 1, Київ')).toBeTruthy();
    });
  });

  it('shows confirmation card when place is selected', async () => {
    renderStep();
    fireEvent.changeText(screen.getByLabelText('Пошук вашого бізнесу в Google...'), 'Ка');
    await waitFor(() => screen.getByLabelText('Кафе Аромат, вул. Хрещатик 1, Київ'));
    fireEvent.press(screen.getByLabelText('Кафе Аромат, вул. Хрещатик 1, Київ'));
    await waitFor(() => {
      expect(screen.getByText('Кафе Аромат')).toBeTruthy();
    });
  });

  it('saves placeId to store on confirm', async () => {
    renderStep();
    fireEvent.changeText(screen.getByLabelText('Пошук вашого бізнесу в Google...'), 'Ка');
    await waitFor(() => screen.getByLabelText('Кафе Аромат, вул. Хрещатик 1, Київ'));
    fireEvent.press(screen.getByLabelText('Кафе Аромат, вул. Хрещатик 1, Київ'));
    await waitFor(() => screen.getByLabelText('Підтвердити місце'));
    fireEvent.press(screen.getByLabelText('Підтвердити місце'));
    expect(mockSetStepData).toHaveBeenCalledWith(7, { placeId: 'place-1' });
    expect(defaultProps.onVerified).toHaveBeenCalledTimes(1);
  });

  it('submit always resolves to true', async () => {
    const { ref } = renderStep();
    const result = await ref.current?.submit();
    expect(result).toBe(true);
  });
});
