import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  SportTeam,
  TheSportsDBResponse,
  TheSportsDBTeamDTO,
} from '../types/sports.types';

const FEATURED_LEAGUES = [
  'English Premier League',
  'NBA',
  'NFL',
  'MLB',
] as const;

export function mapTeamDto(dto: TheSportsDBTeamDTO): SportTeam {
  return {
    id: dto.idTeam,
    name: dto.strTeam,
    shortName: dto.strTeamShort ?? undefined,
    sport: dto.strSport ?? 'Sports',
    league: dto.strLeague ?? 'International',
    country: dto.strCountry ?? 'Global',
    formedYear: dto.intFormedYear ?? undefined,
    stadium: dto.strStadium ?? undefined,
    stadiumLocation: dto.strLocation ?? undefined,
    stadiumCapacity: dto.intStadiumCapacity ?? undefined,
    badgeUrl: dto.strBadge || dto.strTeamBadge || undefined,
    bannerUrl: dto.strBanner || dto.strTeamBanner || undefined,
    description: dto.strDescriptionEN ?? undefined,
    website: dto.strWebsite ?? undefined,
  };
}

export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://www.thesportsdb.com/api/v1/json/3/',
  }),
  endpoints: builder => ({
    getFeaturedTeams: builder.query<SportTeam[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        const results = await Promise.all(
          FEATURED_LEAGUES.map(league =>
            fetchWithBQ(
              `search_all_teams.php?l=${encodeURIComponent(league)}`,
            ),
          ),
        );

        const seenIds = new Set<string>();
        const teams: SportTeam[] = [];
        let firstError = results[0]?.error;

        for (const result of results) {
          if (result.error) {
            if (!firstError) {
              firstError = result.error;
            }
            continue;
          }

          const payload = result.data as TheSportsDBResponse | undefined;
          const leagueTeams = payload?.teams ?? [];
          for (const dto of leagueTeams) {
            if (dto.idTeam && !seenIds.has(dto.idTeam)) {
              seenIds.add(dto.idTeam);
              teams.push(mapTeamDto(dto));
            }
          }
        }

        if (teams.length === 0 && firstError) {
          return { error: firstError };
        }

        return { data: teams };
      },
    }),

    searchTeams: builder.query<SportTeam[], string>({
      query: searchTerm =>
        `searchteams.php?t=${encodeURIComponent(searchTerm.trim())}`,
      transformResponse: (response: TheSportsDBResponse): SportTeam[] => {
        if (!response?.teams) {
          return [];
        }
        return response.teams.map(mapTeamDto);
      },
    }),

    getTeamById: builder.query<SportTeam | null, string>({
      query: teamId => `lookupteam.php?id=${encodeURIComponent(teamId)}`,
      transformResponse: (response: TheSportsDBResponse): SportTeam | null => {
        const first = response?.teams?.[0];
        return first ? mapTeamDto(first) : null;
      },
    }),
  }),
});

export const {
  useGetFeaturedTeamsQuery,
  useSearchTeamsQuery,
  useGetTeamByIdQuery,
} = sportsApi;

