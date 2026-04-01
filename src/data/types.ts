export type SkillLevel = 'Beginner' | 'Casual' | 'Intermediate' | 'Competitive' | 'Advanced';
export type AttendeeStatus = 'attending' | 'declined' | 'pending' | 'waitlist';
export type EventVisibility = 'private' | 'public';
export type StoryType = 'invite' | 'bloc';
export type MemberRole = 'Owner' | 'Moderator' | 'Member';
export type MemberStatus = 'active' | 'warning' | 'suspended';
export type BlocType = 'University' | 'Private Club' | 'Residential' | 'Organization' | 'Community';

export interface UserProfile {
  id: number; name: string; photo: string; age: number; gender: string; city: string;
  bio: string; skillLevel: SkillLevel; eventsAttended: number; noShows: number;
  trophyCount: number; blocsCount: number; accolades: string[];
  interests: Interest[]; trophies: Trophy[]; freeAgency: FreeAgencyListing | null;
}
export interface Interest { name: string; icon: string; level: number; eventsPlayed: number; }
export interface Trophy { name: string; event: string; awardedBy: string; date: string; }
export interface FreeAgencyListing { interest: string; icon: string; blocsListed: number; mission: string; }
export interface Attendee { id: number; name: string; photo: string; status: AttendeeStatus; isPlanner?: boolean; }
export interface FreeAgent {
  id: number; name: string; photo: string; age: number; gender: string;
  skillLevel: SkillLevel; eventsAttended: number; noShows: number; trophyCount: number;
  interest: string; accolades: string[]; blocIds: number[]; mission: string; isSelf?: boolean;
}
export interface CliqEvent {
  id: number; interest: string; title: string; mission: string; heroImage: string;
  plannerName: string; plannerPhoto: string; plannerId: number;
  location: string; dateLabel: string; totalSpots: number; filledSpots: number;
  visibility: EventVisibility; timeLeft: string; gradient: string;
  isOwnEvent: boolean; isPast: boolean; freeAgentCount: number;
  clique: Attendee[]; bench: Attendee[]; freeAgents: FreeAgent[]; blocIds: number[];
  joinByTime?: string; noFaultDrop?: string; adCutoff?: string;
  lastMessage?: { name: string; photo: string; text: string };
}
export interface DiscoverEvent {
  id: number; interest: string; title: string; mission: string; heroImage: string;
  plannerName: string; plannerPhoto: string; dateLabel: string;
  totalSpots: number; filledSpots: number; location: string; blocName: string;
  gradient: string; isHot: boolean;
  planner: { age: number; gender: string; skillLevel: SkillLevel; eventsAttended: number; noShows: number; trophyCount: number; accolades: string[]; bio: string; };
  mutualBlocs: string[]; mutualFriends: { name: string; photo: string }[];
}
export interface Story {
  type: StoryType; id: string; unread: boolean;
  fromName?: string; fromPhoto?: string; eventInterest?: string; eventTimeLeft?: string;
  blocIcon?: string; blocName?: string; eventCount?: number;
}
export interface Bloc {
  id: number; name: string; memberCount: number; icon: string; type: BlocType; city: string;
  description: string; bannerImage: string; ownerName: string; ownerPhoto: string;
  isOwner: boolean; qrCode: string; nations: string[]; settings: BlocSettings;
  members: BlocMember[]; pendingRequests: JoinRequest[]; events: BlocEvent[];
  freeAgents: FreeAgent[]; leaderboard: LeaderboardEntry[];
}
export interface BlocSettings { approval: 'Auto-approve' | 'Request to join'; visibility: 'Public' | 'Private'; posting: 'Anyone' | 'Members only'; notifications: boolean; }
export interface BlocMember { id: number; name: string; photo: string; role: MemberRole; joined: string; eventsAttended: number; noShows: number; status: MemberStatus; }
export interface JoinRequest { id: number; name: string; photo: string; requestedAt: string; message: string; }
export interface BlocEvent { title: string; interest: string; mission: string; plannerName: string; plannerPhoto: string; dateLabel: string; totalSpots: number; filledSpots: number; timeLeft: string; gradient: string; heroImage: string; }
export interface LeaderboardEntry { name: string; photo: string; eventsAttended: number; freeAgentsRecruited: number; }
export interface DiscoverBloc { name: string; memberCount: number; icon: string; type: BlocType; city: string; description: string; bannerImage: string; ownerName: string; ownerPhoto: string; nations: string[]; settings: BlocSettings; }
export interface Friend { id: number; name: string; photo: string; totalEvents: number; level: number; accolades?: string[]; suggested?: boolean; }

export const INTEREST_ICONS: Record<string, string> = { 'Tennis': '🎾', 'Volleyball': '🏐', 'Golf': '⛳', 'Basketball': '🏀', 'Spikeball': '🔴', 'Board Games': '🎮', 'Running': '🏃', 'Yoga': '🧘', 'Hiking': '🥾', 'Pickleball': '🏓', 'Soccer': '⚽', 'Swimming': '🏊' };
export const ACCOLADE_ICONS: Record<string, string> = { 'Athletic': '💪', 'Chill': '😎', 'Prompt': '⏰', 'Great Player': '⭐', 'Honest': '🤝', 'Professional': '👔', 'Easygoing': '🌊', 'Hilarious': '😂', 'Knowledgeable': '🧠', 'Competitive': '🔥' };
export const ALL_INTERESTS = Object.keys(INTEREST_ICONS);
export const ALL_ACCOLADES = Object.keys(ACCOLADE_ICONS);
