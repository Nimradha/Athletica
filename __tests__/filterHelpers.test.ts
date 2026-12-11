import {
  filterTeams,
  formatDisplayName,
  isSriLankaTeam,
  truncateText,
} from '../src/shared/utils/filterHelpers';
import { SportTeam } from '../src/features/sports/types/sports.types';

const sampleTeams: SportTeam[] = [
  {
    id: '1',
    name: 'Sri Lanka',
    sport: 'Cricket',
    league: 'International Cricket',
    country: 'Sri Lanka',
    stadium: 'R. Premadasa Stadium',
  },
  {
    id: '2',
    name: 'Colombo Strikers',
    sport: 'Cricket',
    league: 'Lanka Premier League',
    country: 'Sri Lanka',
    stadium: 'Galle International Stadium',
  },
  {
    id: '3',
    name: 'Sri Lanka Rugby',
    sport: 'Rugby',
    league: 'Asia Rugby Championship',
    country: 'Sri Lanka',
  },
  {
    id: '4',
    name: 'Boston Celtics',
    sport: 'Basketball',
    league: 'NBA',
    country: 'United States',
  },
];

describe('filterHelpers utilities', () => {
  it('identifies Sri Lanka teams accurately via country, name, or league', () => {
    expect(isSriLankaTeam(sampleTeams[0])).toBe(true);
    expect(isSriLankaTeam(sampleTeams[1])).toBe(true);
    expect(isSriLankaTeam(sampleTeams[2])).toBe(true);
    expect(isSriLankaTeam(sampleTeams[3])).toBe(false);
  });

  it('filters teams by sport chip and search query across name, league, and stadium', () => {
    const cricketOnly = filterTeams(sampleTeams, 'Cricket', '');
    expect(cricketOnly.map(t => t.id)).toEqual(['1', '2']);

    const byStadium = filterTeams(sampleTeams, 'All', 'premadasa');
    expect(byStadium.map(t => t.id)).toEqual(['1']);

    const combined = filterTeams(sampleTeams, 'Cricket', 'lanka premier');
    expect(combined.map(t => t.id)).toEqual(['2']);

    const noMatches = filterTeams(sampleTeams, 'Rugby', 'colombo');
    expect(noMatches).toEqual([]);
  });

  it('truncates long descriptions and provides a fallback when missing', () => {
    expect(truncateText(undefined)).toBe('No description available.');
    expect(truncateText('Short bio', 50)).toBe('Short bio');
    expect(truncateText('A'.repeat(40), 10)).toBe('AAAAAAAAAA...');
  });

  it('formats display name with graceful fallbacks', () => {
    expect(formatDisplayName('Nimradha', 'Nethmini', 'nimradha')).toBe(
      'Nimradha Nethmini',
    );
    expect(formatDisplayName(undefined, undefined, 'emilys')).toBe('emilys');
    expect(formatDisplayName(undefined, undefined, undefined)).toBe(
      'Sports Fan',
    );
  });
});

