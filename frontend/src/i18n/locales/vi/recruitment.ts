import type { DeepStringRecord } from "./common"
import { viRecruitmentCandidatesKanban } from "./recruitment/candidates-kanban"
import { viRecruitmentCoreDashboard } from "./recruitment/core-dashboard"
import { viRecruitmentInterviewsOffers } from "./recruitment/interviews-offers"
import { viRecruitmentPostingsIntake } from "./recruitment/postings-intake"

/** Vietnamese recruitment module dictionary. */
export const viRecruitment = {
  coreDashboard: viRecruitmentCoreDashboard,
  postingsIntake: viRecruitmentPostingsIntake,
  candidatesKanban: viRecruitmentCandidatesKanban,
  interviewsOffers: viRecruitmentInterviewsOffers,
} as const

export type RecruitmentDictionary = DeepStringRecord<typeof viRecruitment>
