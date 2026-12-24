export interface ApplicationRecord {
  id: number;
  ref_id: string;
  full_name: string;
  email: string;
  phone: string;
  college: string;
  college_tier: "A" | "B" | "C";
  city: string;
  degree: string;
  linkedin: string;
  footprint: string;
  scenario1: string;
  scenario2: string;
  track: string;
  video_url: string;
  exam_month: string;
  status: "submitted" | "shortlisted" | "approved" | "waitlisted" | "rejected";
  score_network: number;
  score_execution: number;
  score_communication: number;
  score_hunger: number;
  total_score: number;
  reviewer_notes: string;
  fellow_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface PointEventRecord {
  id: number;
  activity_type: string;
  points: number;
  quantity: number;
  event_tag: string;
  proof_note: string;
  awarded_month: string;
  created_at: string;
}

export interface FellowRecord {
  id: number;
  application_id: number | null;
  code: string;
  full_name: string;
  email: string;
  college: string;
  college_tier: "A" | "B" | "C";
  city: string;
  track: string;
  active: number;
  joined_at: string;
}

export interface FellowWithMetrics extends FellowRecord {
  total_points: number;
  attendees_driven: number;
  startups_scouted: number;
  mous_signed: number;
  activations_hosted: number;
  posts_published: number;
  tier: string;
  tier_label: string;
  tier_name: string;
  next_tier_min: number | null;
  events: PointEventRecord[];
}

export interface TaskSubmissionRecord {
  id: number;
  ref_id: string;
  fellow_id: number;
  activity_type: string;
  quantity: number;
  event_tag: string;
  proof_url: string;
  proof_note: string;
  awarded_month: string;
  status: "pending" | "approved" | "rejected";
  points_awarded: number;
  reviewer_note: string;
  created_at: string;
  reviewed_at: string | null;
  fellow_code?: string;
  fellow_name?: string;
  fellow_college?: string;
}

export interface MouRequestRecord {
  id: number;
  ref_id: string;
  contact_name: string;
  society_college: string;
  contact_info: string;
  status: "new" | "contacted" | "signed" | "archived";
  notes: string;
  created_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  code: string;
  full_name: string;
  college: string;
  college_tier: string;
  city: string;
  track: string;
  total_points: number;
  tier: string;
  tier_label: string;
  attendees_driven: number;
  startups_scouted: number;
  mous_signed: number;
  activations_hosted: number;
}

export interface EplEntry {
  rank: number;
  college: string;
  city: string;
  college_tier: string;
  fellows: number;
  total_points: number;
  startups_scouted: number;
  mous_signed: number;
}
