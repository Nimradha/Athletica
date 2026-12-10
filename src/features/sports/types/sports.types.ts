export interface SportTeam {
  id: string;
  name: string;
  shortName?: string;
  sport: string;
  league: string;
  country: string;
  formedYear?: string;
  stadium?: string;
  stadiumLocation?: string;
  stadiumCapacity?: string;
  badgeUrl?: string;
  bannerUrl?: string;
  description?: string;
  website?: string;
}

export interface TheSportsDBTeamDTO {
  idTeam: string;
  strTeam: string;
  strTeamShort?: string | null;
  strSport?: string | null;
  strLeague?: string | null;
  strCountry?: string | null;
  intFormedYear?: string | null;
  strStadium?: string | null;
  strLocation?: string | null;
  intStadiumCapacity?: string | null;
  strBadge?: string | null;
  strTeamBadge?: string | null;
  strBanner?: string | null;
  strTeamBanner?: string | null;
  strDescriptionEN?: string | null;
  strWebsite?: string | null;
}

export interface TheSportsDBResponse {
  teams: TheSportsDBTeamDTO[] | null;
}

export const SPORT_FILTER_CHIPS = [
  'All',
  'Soccer',
  'Basketball',
  'American Football',
  'Baseball',
] as const;

export type SportFilter = (typeof SPORT_FILTER_CHIPS)[number];

