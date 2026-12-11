import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FilterChips } from '../src/features/sports/components/FilterChips';
import { SearchBar } from '../src/features/sports/components/SearchBar';
import { SportCard } from '../src/features/sports/components/SportCard';
import { SportTeam } from '../src/features/sports/types/sports.types';
import { AppButton } from '../src/shared/components/AppButton';
import { StateView } from '../src/shared/components/StateView';
import { ThemeProvider, useTheme } from '../src/theme';

jest.mock('react-native-vector-icons/Feather', () => 'Feather');
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

const sampleTeam: SportTeam = {
  id: '135001',
  name: 'Colombo Strikers',
  sport: 'Cricket',
  league: 'Lanka Premier League',
  country: 'Sri Lanka',
  stadium: 'R. Premadasa Stadium',
  description: 'Franchise cricket team representing Colombo in Sri Lanka.',
};

const ThemeProbe: React.FC = () => {
  const { mode, toggleTheme } = useTheme();
  return (
    <>
      <Text testID="theme-mode">{mode}</Text>
      <AppButton label="Switch Theme" onPress={toggleTheme} />
    </>
  );
};

describe('React Native Testing Library component tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders SportCard info and handles card press & favourite toggle', async () => {
    const onPress = jest.fn();
    const onToggleFavourite = jest.fn();

    await render(
      <SportCard
        team={sampleTeam}
        onPress={onPress}
        isFavourite={false}
        onToggleFavourite={onToggleFavourite}
      />,
    );

    expect(screen.getByText('Colombo Strikers')).toBeTruthy();
    expect(screen.getByText('Sri Lanka')).toBeTruthy();
    expect(screen.getByText('Cricket')).toBeTruthy();
    expect(screen.getByText('R. Premadasa Stadium')).toBeTruthy();

    await fireEvent.press(
      screen.getByLabelText('Open details for Colombo Strikers'),
    );
    expect(onPress).toHaveBeenCalledWith('135001');

    await fireEvent.press(
      screen.getByLabelText('Add Colombo Strikers to favourites'),
    );
    expect(onToggleFavourite).toHaveBeenCalledWith(sampleTeam);
  });

  it('updates SearchBar input and clears when clear button is pressed', async () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();

    await render(
      <SearchBar
        value="Colombo"
        onChangeText={onChangeText}
        onClear={onClear}
        placeholder="Search Sri Lanka teams..."
      />,
    );

    await fireEvent.changeText(
      screen.getByPlaceholderText('Search Sri Lanka teams...'),
      'Jaffna',
    );
    expect(onChangeText).toHaveBeenCalledWith('Jaffna');

    await fireEvent.press(screen.getByLabelText('Clear search'));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('highlights the selected FilterChip and emits onSelect when tapped', async () => {
    const onSelect = jest.fn();

    await render(
      <FilterChips
        selected="Cricket"
        onSelect={onSelect}
        chips={['All', 'Cricket', 'Rugby']}
      />,
    );

    const cricketChip = screen.getByLabelText('Filter by Cricket');
    expect(cricketChip.props.accessibilityState).toEqual({ selected: true });

    await fireEvent.press(screen.getByLabelText('Filter by Rugby'));
    expect(onSelect).toHaveBeenCalledWith('Rugby');
  });

  it('renders StateView error state and triggers Retry callback', async () => {
    const onRetry = jest.fn();

    await render(
      <StateView
        mode="error"
        title="Network error"
        message="Unable to load teams."
        actionLabel="Retry"
        onAction={onRetry}
      />,
    );

    expect(screen.getByText('Network error')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('hydrates and persists dark mode preference in ThemeProvider', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce('dark');

    await render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('theme-mode').props.children).toBe('dark');
    });

    await fireEvent.press(screen.getByLabelText('Switch Theme'));

    await waitFor(() => {
      expect(screen.getByTestId('theme-mode').props.children).toBe('light');
    });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@athletica/theme_mode_v1',
      'light',
    );
  });
});
