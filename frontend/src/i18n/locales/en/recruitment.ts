import type { RecruitmentDictionary } from "../vi/recruitment"
import { enRecruitmentCandidatesKanban } from "./recruitment/candidates-kanban"
import { enRecruitmentCoreDashboard } from "./recruitment/core-dashboard"
import { enRecruitmentInterviewsOffers } from "./recruitment/interviews-offers"
import { enRecruitmentPostingsIntake } from "./recruitment/postings-intake"

/** English recruitment module dictionary matching `viRecruitment` keys strictly. */
export const enRecruitment: RecruitmentDictionary = {
  coreDashboard: enRecruitmentCoreDashboard,
  postingsIntake: enRecruitmentPostingsIntake,
  candidatesKanban: enRecruitmentCandidatesKanban,
  interviewsOffers: enRecruitmentInterviewsOffers,
}
