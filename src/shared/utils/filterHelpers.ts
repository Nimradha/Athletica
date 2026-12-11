import { SportTeam } from '../../features/sports/types/sports.types';

/**
 * Checks whether a team belongs to Sri Lanka (by country, name, or league).
 */
export function isSriLankaTeam(team: SportTeam): boolean {
  const country = team.country.toLowerCase();
  const name = team.name.toLowerCase();
  const league = team.league.toLowerCase();
  return (
    country.includes('sri lanka') ||
    name.includes('sri lanka') ||
    league.includes('lanka')
  );
}

/**
 * Filters a list of sports teams by an optional sport category chip and search query.
 */
export function filterTeams(
  teams: SportTeam[],
  selectedSport: string,
  query: string,
): SportTeam[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedSport = selectedSport.trim().toLowerCase();

  return teams.filter(team => {
    const matchesSport =
      !normalizedSport ||
      normalizedSport === 'all' ||
      team.sport.toLowerCase() === normalizedSport;

    if (!matchesSport) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      team.name.toLowerCase().includes(normalizedQuery) ||
      team.league.toLowerCase().includes(normalizedQuery) ||
      team.country.toLowerCase().includes(normalizedQuery) ||
      (team.stadium?.toLowerCase().includes(normalizedQuery) ?? false)
    );
  });
}

/**
 * Truncates long text safely without cutting mid-word when possible.
 */
export function truncateText(text: string | undefined, maxLength = 120): string {
  if (!text) {
    return 'No description available.';
  }
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxLength).trimEnd()}...`;
}

/**
 * Formats a user's display name gracefully from first/last name or username.
 */
export function formatDisplayName(
  firstName?: string,
  lastName?: string,
  username?: string,
): string {
  const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
  return fullName || username || 'Sports Fan';
}

