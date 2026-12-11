import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { isSriLankaTeam } from '../../../shared/utils/filterHelpers';
import {
  SportTeam,
  TheSportsDBResponse,
  TheSportsDBTeamDTO,
} from '../types/sports.types';

const SRI_LANKA_ENDPOINTS = [
  'searchteams.php?t=Sri%20Lanka',
  'search_all_teams.php?l=Lanka%20Premier%20League',
  'search_all_teams.php?s=Cricket&c=Sri%20Lanka',
  'search_all_teams.php?s=Soccer&c=Sri%20Lanka',
  'search_all_teams.php?s=Rugby&c=Sri%20Lanka',
] as const;

export function mapTeamDto(dto: TheSportsDBTeamDTO): SportTeam {
  return {
    id: dto.idTeam,
    name: dto.strTeam,
    shortName: dto.strTeamShort ?? undefined,
    sport: dto.strSport ?? 'Sports',
    league: dto.strLeague ?? 'Sri Lanka',
    country: dto.strCountry ?? 'Sri Lanka',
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
    baseUrl: 'https://www.thesportsdb.com/api/v1/json/123/',
  }),
  endpoints: builder => ({
    getFeaturedTeams: builder.query<SportTeam[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        const seenIds = new Set<string>();
        const teams: SportTeam[] = [];
        let firstError: unknown;

        for (const endpoint of SRI_LANKA_ENDPOINTS) {
          const result = await fetchWithBQ(endpoint);

          if (result.error) {
            if (!firstError) {
              firstError = result.error;
            }
            continue;
          }

          const payload = result.data as TheSportsDBResponse | undefined;
          const fetchedTeams = payload?.teams ?? [];
          for (const dto of fetchedTeams) {
            if (!dto.idTeam || seenIds.has(dto.idTeam)) {
              continue;
            }
            const mapped = mapTeamDto(dto);
            if (isSriLankaTeam(mapped)) {
              seenIds.add(dto.idTeam);
              teams.push(mapped);
            }
          }
        }

        if (teams.length === 0 && firstError) {
          return { error: firstError as never };
        }

        teams.sort((a, b) => a.name.localeCompare(b.name));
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
        return response.teams.map(mapTeamDto).filter(isSriLankaTeam);
      },
    }),

    getTeamById: builder.query<SportTeam | null, string>({
      async queryFn(teamId, queryApi, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ(
          `lookupteam.php?id=${encodeURIComponent(teamId)}`,
        );

        if (result.error) {
          return { error: result.error };
        }

        const payload = result.data as TheSportsDBResponse | undefined;
        const first = payload?.teams?.[0];
        if (first && first.idTeam === teamId) {
          return { data: mapTeamDto(first) };
        }

        // On TheSportsDB's free key (123), lookupteam.php may return a placeholder
        // team instead of the requested ID. When that happens, resolve the matching
        // team name from cached API/favourites state and fetch full details via searchteams.php.
        const state = queryApi.getState() as {
          favourites?: { items?: SportTeam[] };
          sportsApi?: {
            queries?: Record<string, { data?: unknown } | undefined>;
          };
        };

        const cachedLists: SportTeam[] = [
          ...(state.favourites?.items ?? []),
        ];
        const queries = state.sportsApi?.queries ?? {};
        for (const entry of Object.values(queries)) {
          if (Array.isArray(entry?.data)) {
            cachedLists.push(...(entry.data as SportTeam[]));
          }
        }

        const cachedMatch = cachedLists.find(team => team.id === teamId);
        if (cachedMatch) {
          const searchResult = await fetchWithBQ(
            `searchteams.php?t=${encodeURIComponent(cachedMatch.name)}`,
          );
          if (!searchResult.error) {
            const searchPayload = searchResult.data as
              | TheSportsDBResponse
              | undefined;
            const exact = searchPayload?.teams?.find(
              dto => dto.idTeam === teamId,
            );
            if (exact) {
              return { data: mapTeamDto(exact) };
            }
          }
          return { data: cachedMatch };
        }

        return { data: first ? mapTeamDto(first) : null };
      },
    }),
  }),
});

export const {
  useGetFeaturedTeamsQuery,
  useSearchTeamsQuery,
  useGetTeamByIdQuery,
} = sportsApi;
