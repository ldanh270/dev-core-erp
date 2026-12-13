-- Standardize all 43 PostgreSQL enum values from lower_snake_case to UPPER_SNAKE_CASE.
-- Uses ALTER TYPE ... RENAME VALUE so existing rows, defaults, and partial index predicates stay intact.

-- Enum: EmployeeStatus
ALTER TYPE "EmployeeStatus" RENAME VALUE 'active' TO 'ACTIVE';
ALTER TYPE "EmployeeStatus" RENAME VALUE 'inactive' TO 'INACTIVE';
ALTER TYPE "EmployeeStatus" RENAME VALUE 'on_leave' TO 'ON_LEAVE';
ALTER TYPE "EmployeeStatus" RENAME VALUE 'terminated' TO 'TERMINATED';

-- Enum: EmployeeType
ALTER TYPE "EmployeeType" RENAME VALUE 'full_time' TO 'FULL_TIME';
ALTER TYPE "EmployeeType" RENAME VALUE 'part_time' TO 'PART_TIME';
ALTER TYPE "EmployeeType" RENAME VALUE 'contractor' TO 'CONTRACTOR';
ALTER TYPE "EmployeeType" RENAME VALUE 'intern' TO 'INTERN';

-- Enum: ContractType
ALTER TYPE "ContractType" RENAME VALUE 'trial' TO 'TRIAL';
ALTER TYPE "ContractType" RENAME VALUE 'definite' TO 'DEFINITE';
ALTER TYPE "ContractType" RENAME VALUE 'indefinite' TO 'INDEFINITE';
ALTER TYPE "ContractType" RENAME VALUE 'service' TO 'SERVICE';

-- Enum: ContractStatus
ALTER TYPE "ContractStatus" RENAME VALUE 'draft' TO 'DRAFT';
ALTER TYPE "ContractStatus" RENAME VALUE 'pending_signature' TO 'PENDING_SIGNATURE';
ALTER TYPE "ContractStatus" RENAME VALUE 'active' TO 'ACTIVE';
ALTER TYPE "ContractStatus" RENAME VALUE 'expired' TO 'EXPIRED';
ALTER TYPE "ContractStatus" RENAME VALUE 'terminated' TO 'TERMINATED';
ALTER TYPE "ContractStatus" RENAME VALUE 'renewed' TO 'RENEWED';

-- Enum: WorkScheduleType
ALTER TYPE "WorkScheduleType" RENAME VALUE 'full_time' TO 'FULL_TIME';
ALTER TYPE "WorkScheduleType" RENAME VALUE 'part_time' TO 'PART_TIME';

-- Enum: ShiftStatus
ALTER TYPE "ShiftStatus" RENAME VALUE 'scheduled' TO 'SCHEDULED';
ALTER TYPE "ShiftStatus" RENAME VALUE 'holiday_pending' TO 'HOLIDAY_PENDING';
ALTER TYPE "ShiftStatus" RENAME VALUE 'confirmed' TO 'CONFIRMED';
ALTER TYPE "ShiftStatus" RENAME VALUE 'cancelled' TO 'CANCELLED';

-- Enum: AttendanceStatus
ALTER TYPE "AttendanceStatus" RENAME VALUE 'on_time' TO 'ON_TIME';
ALTER TYPE "AttendanceStatus" RENAME VALUE 'late' TO 'LATE';
ALTER TYPE "AttendanceStatus" RENAME VALUE 'early_leave' TO 'EARLY_LEAVE';
ALTER TYPE "AttendanceStatus" RENAME VALUE 'absent' TO 'ABSENT';
ALTER TYPE "AttendanceStatus" RENAME VALUE 'overtime' TO 'OVERTIME';

-- Enum: PartTimeAvailabilityStatus
ALTER TYPE "PartTimeAvailabilityStatus" RENAME VALUE 'draft' TO 'DRAFT';
ALTER TYPE "PartTimeAvailabilityStatus" RENAME VALUE 'submitted' TO 'SUBMITTED';
ALTER TYPE "PartTimeAvailabilityStatus" RENAME VALUE 'approved' TO 'APPROVED';
ALTER TYPE "PartTimeAvailabilityStatus" RENAME VALUE 'rejected' TO 'REJECTED';

-- Enum: ApplicationType
ALTER TYPE "ApplicationType" RENAME VALUE 'leave' TO 'LEAVE';
ALTER TYPE "ApplicationType" RENAME VALUE 'overtime' TO 'OVERTIME';
ALTER TYPE "ApplicationType" RENAME VALUE 'work_from_home' TO 'WORK_FROM_HOME';
ALTER TYPE "ApplicationType" RENAME VALUE 'shift_swap' TO 'SHIFT_SWAP';
ALTER TYPE "ApplicationType" RENAME VALUE 'business_trip' TO 'BUSINESS_TRIP';
ALTER TYPE "ApplicationType" RENAME VALUE 'late_early' TO 'LATE_EARLY';
ALTER TYPE "ApplicationType" RENAME VALUE 'regime' TO 'REGIME';
ALTER TYPE "ApplicationType" RENAME VALUE 'resignation' TO 'RESIGNATION';
ALTER TYPE "ApplicationType" RENAME VALUE 'forgot_card' TO 'FORGOT_CARD';
ALTER TYPE "ApplicationType" RENAME VALUE 'recruitment' TO 'RECRUITMENT';

-- Enum: ApplicationStatus
ALTER TYPE "ApplicationStatus" RENAME VALUE 'pending' TO 'PENDING';
ALTER TYPE "ApplicationStatus" RENAME VALUE 'partner_pending' TO 'PARTNER_PENDING';
ALTER TYPE "ApplicationStatus" RENAME VALUE 'approved' TO 'APPROVED';
ALTER TYPE "ApplicationStatus" RENAME VALUE 'rejected' TO 'REJECTED';
ALTER TYPE "ApplicationStatus" RENAME VALUE 'cancelled' TO 'CANCELLED';

-- Enum: LeaveType
ALTER TYPE "LeaveType" RENAME VALUE 'annual_leave' TO 'ANNUAL_LEAVE';
ALTER TYPE "LeaveType" RENAME VALUE 'sick_leave' TO 'SICK_LEAVE';
ALTER TYPE "LeaveType" RENAME VALUE 'maternity_leave' TO 'MATERNITY_LEAVE';
ALTER TYPE "LeaveType" RENAME VALUE 'bereavement_leave' TO 'BEREAVEMENT_LEAVE';
ALTER TYPE "LeaveType" RENAME VALUE 'marriage_leave' TO 'MARRIAGE_LEAVE';
ALTER TYPE "LeaveType" RENAME VALUE 'unpaid_leave' TO 'UNPAID_LEAVE';
ALTER TYPE "LeaveType" RENAME VALUE 'other' TO 'OTHER';

-- Enum: RegimeType
ALTER TYPE "RegimeType" RENAME VALUE 'paid' TO 'PAID';
ALTER TYPE "RegimeType" RENAME VALUE 'unpaid' TO 'UNPAID';

-- Enum: HolidayType
ALTER TYPE "HolidayType" RENAME VALUE 'national' TO 'NATIONAL';
ALTER TYPE "HolidayType" RENAME VALUE 'company' TO 'COMPANY';

-- Enum: HolidayScope
ALTER TYPE "HolidayScope" RENAME VALUE 'all' TO 'ALL';
ALTER TYPE "HolidayScope" RENAME VALUE 'position' TO 'POSITION';
ALTER TYPE "HolidayScope" RENAME VALUE 'employees' TO 'EMPLOYEES';

-- Enum: PayrollStatus
ALTER TYPE "PayrollStatus" RENAME VALUE 'draft' TO 'DRAFT';
ALTER TYPE "PayrollStatus" RENAME VALUE 'pending_approval' TO 'PENDING_APPROVAL';
ALTER TYPE "PayrollStatus" RENAME VALUE 'approved' TO 'APPROVED';
ALTER TYPE "PayrollStatus" RENAME VALUE 'rejected' TO 'REJECTED';
ALTER TYPE "PayrollStatus" RENAME VALUE 'paid' TO 'PAID';

-- Enum: ComponentType
ALTER TYPE "ComponentType" RENAME VALUE 'addition' TO 'ADDITION';
ALTER TYPE "ComponentType" RENAME VALUE 'deduction' TO 'DEDUCTION';

-- Enum: ComponentValueType
ALTER TYPE "ComponentValueType" RENAME VALUE 'currency' TO 'CURRENCY';
ALTER TYPE "ComponentValueType" RENAME VALUE 'number' TO 'NUMBER';
ALTER TYPE "ComponentValueType" RENAME VALUE 'percentage' TO 'PERCENTAGE';

-- Enum: ProjectStatus
ALTER TYPE "ProjectStatus" RENAME VALUE 'planning' TO 'PLANNING';
ALTER TYPE "ProjectStatus" RENAME VALUE 'active' TO 'ACTIVE';
ALTER TYPE "ProjectStatus" RENAME VALUE 'on_hold' TO 'ON_HOLD';
ALTER TYPE "ProjectStatus" RENAME VALUE 'completed' TO 'COMPLETED';
ALTER TYPE "ProjectStatus" RENAME VALUE 'cancelled' TO 'CANCELLED';

-- Enum: ProjectMemberWorkMode
ALTER TYPE "ProjectMemberWorkMode" RENAME VALUE 'remote' TO 'REMOTE';
ALTER TYPE "ProjectMemberWorkMode" RENAME VALUE 'onsite' TO 'ONSITE';

-- Enum: TaskCreationPolicy
ALTER TYPE "TaskCreationPolicy" RENAME VALUE 'leader_only' TO 'LEADER_ONLY';
ALTER TYPE "TaskCreationPolicy" RENAME VALUE 'all_members' TO 'ALL_MEMBERS';

-- Enum: TaskStatus
ALTER TYPE "TaskStatus" RENAME VALUE 'todo' TO 'TODO';
ALTER TYPE "TaskStatus" RENAME VALUE 'in_progress' TO 'IN_PROGRESS';
ALTER TYPE "TaskStatus" RENAME VALUE 'in_review' TO 'IN_REVIEW';
ALTER TYPE "TaskStatus" RENAME VALUE 'done' TO 'DONE';
ALTER TYPE "TaskStatus" RENAME VALUE 'cancelled' TO 'CANCELLED';
ALTER TYPE "TaskStatus" RENAME VALUE 'reopened' TO 'REOPENED';

-- Enum: TaskPriority
ALTER TYPE "TaskPriority" RENAME VALUE 'low' TO 'LOW';
ALTER TYPE "TaskPriority" RENAME VALUE 'medium' TO 'MEDIUM';
ALTER TYPE "TaskPriority" RENAME VALUE 'high' TO 'HIGH';
ALTER TYPE "TaskPriority" RENAME VALUE 'urgent' TO 'URGENT';

-- Enum: SpentTimeStatus
ALTER TYPE "SpentTimeStatus" RENAME VALUE 'pending' TO 'PENDING';
ALTER TYPE "SpentTimeStatus" RENAME VALUE 'approved' TO 'APPROVED';
ALTER TYPE "SpentTimeStatus" RENAME VALUE 'rejected' TO 'REJECTED';

-- Enum: PasswordResetStatus
ALTER TYPE "PasswordResetStatus" RENAME VALUE 'pending' TO 'PENDING';
ALTER TYPE "PasswordResetStatus" RENAME VALUE 'approved' TO 'APPROVED';
ALTER TYPE "PasswordResetStatus" RENAME VALUE 'rejected' TO 'REJECTED';
ALTER TYPE "PasswordResetStatus" RENAME VALUE 'used' TO 'USED';
ALTER TYPE "PasswordResetStatus" RENAME VALUE 'expired' TO 'EXPIRED';

-- Enum: ActivityCategory
ALTER TYPE "ActivityCategory" RENAME VALUE 'auth' TO 'AUTH';
ALTER TYPE "ActivityCategory" RENAME VALUE 'role' TO 'ROLE';
ALTER TYPE "ActivityCategory" RENAME VALUE 'security' TO 'SECURITY';

-- Enum: ActivityAction
ALTER TYPE "ActivityAction" RENAME VALUE 'login' TO 'LOGIN';
ALTER TYPE "ActivityAction" RENAME VALUE 'logout' TO 'LOGOUT';
ALTER TYPE "ActivityAction" RENAME VALUE 'failed_login' TO 'FAILED_LOGIN';
ALTER TYPE "ActivityAction" RENAME VALUE 'role_assigned' TO 'ROLE_ASSIGNED';
ALTER TYPE "ActivityAction" RENAME VALUE 'role_revoked' TO 'ROLE_REVOKED';
ALTER TYPE "ActivityAction" RENAME VALUE 'account_locked' TO 'ACCOUNT_LOCKED';
ALTER TYPE "ActivityAction" RENAME VALUE 'account_unlocked' TO 'ACCOUNT_UNLOCKED';

-- Enum: RequisitionStatus
ALTER TYPE "RequisitionStatus" RENAME VALUE 'draft' TO 'DRAFT';
ALTER TYPE "RequisitionStatus" RENAME VALUE 'pending_approval' TO 'PENDING_APPROVAL';
ALTER TYPE "RequisitionStatus" RENAME VALUE 'approved' TO 'APPROVED';
ALTER TYPE "RequisitionStatus" RENAME VALUE 'rejected' TO 'REJECTED';
ALTER TYPE "RequisitionStatus" RENAME VALUE 'closed' TO 'CLOSED';
ALTER TYPE "RequisitionStatus" RENAME VALUE 'filled' TO 'FILLED';

-- Enum: RequisitionPriority
ALTER TYPE "RequisitionPriority" RENAME VALUE 'low' TO 'LOW';
ALTER TYPE "RequisitionPriority" RENAME VALUE 'medium' TO 'MEDIUM';
ALTER TYPE "RequisitionPriority" RENAME VALUE 'high' TO 'HIGH';
ALTER TYPE "RequisitionPriority" RENAME VALUE 'urgent' TO 'URGENT';

-- Enum: PostingStatus
ALTER TYPE "PostingStatus" RENAME VALUE 'draft' TO 'DRAFT';
ALTER TYPE "PostingStatus" RENAME VALUE 'open' TO 'OPEN';
ALTER TYPE "PostingStatus" RENAME VALUE 'paused' TO 'PAUSED';
ALTER TYPE "PostingStatus" RENAME VALUE 'closed' TO 'CLOSED';
ALTER TYPE "PostingStatus" RENAME VALUE 'archived' TO 'ARCHIVED';

-- Enum: RecruitmentChannel
ALTER TYPE "RecruitmentChannel" RENAME VALUE 'linkedin' TO 'LINKEDIN';
ALTER TYPE "RecruitmentChannel" RENAME VALUE 'facebook' TO 'FACEBOOK';
ALTER TYPE "RecruitmentChannel" RENAME VALUE 'google_form' TO 'GOOGLE_FORM';
ALTER TYPE "RecruitmentChannel" RENAME VALUE 'company_website' TO 'COMPANY_WEBSITE';
ALTER TYPE "RecruitmentChannel" RENAME VALUE 'agency' TO 'AGENCY';
ALTER TYPE "RecruitmentChannel" RENAME VALUE 'referral' TO 'REFERRAL';
ALTER TYPE "RecruitmentChannel" RENAME VALUE 'other' TO 'OTHER';

-- Enum: ConnectorStatus
ALTER TYPE "ConnectorStatus" RENAME VALUE 'not_configured' TO 'NOT_CONFIGURED';
ALTER TYPE "ConnectorStatus" RENAME VALUE 'ready' TO 'READY';
ALTER TYPE "ConnectorStatus" RENAME VALUE 'error' TO 'ERROR';

-- Enum: RecruitmentApplicationStatus
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'new' TO 'NEW';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'reviewing' TO 'REVIEWING';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'shortlisted' TO 'SHORTLISTED';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'interviewing' TO 'INTERVIEWING';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'final_review' TO 'FINAL_REVIEW';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'offer_sent' TO 'OFFER_SENT';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'offer_accepted' TO 'OFFER_ACCEPTED';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'offer_declined' TO 'OFFER_DECLINED';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'offer_rescinded' TO 'OFFER_RESCINDED';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'background_check' TO 'BACKGROUND_CHECK';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'pending_onboarding' TO 'PENDING_ONBOARDING';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'hired' TO 'HIRED';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'rejected' TO 'REJECTED';
ALTER TYPE "RecruitmentApplicationStatus" RENAME VALUE 'candidate_withdrew' TO 'CANDIDATE_WITHDREW';

-- Enum: RecruitmentSource
ALTER TYPE "RecruitmentSource" RENAME VALUE 'website' TO 'WEBSITE';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'linkedin' TO 'LINKEDIN';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'referral' TO 'REFERRAL';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'facebook' TO 'FACEBOOK';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'recruitment_agency' TO 'RECRUITMENT_AGENCY';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'google_form' TO 'GOOGLE_FORM';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'company_website' TO 'COMPANY_WEBSITE';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'agency' TO 'AGENCY';
ALTER TYPE "RecruitmentSource" RENAME VALUE 'other' TO 'OTHER';

-- Enum: InterviewFormat
ALTER TYPE "InterviewFormat" RENAME VALUE 'in_person' TO 'IN_PERSON';
ALTER TYPE "InterviewFormat" RENAME VALUE 'video_call' TO 'VIDEO_CALL';
ALTER TYPE "InterviewFormat" RENAME VALUE 'phone' TO 'PHONE';

-- Enum: InterviewRoundStatus
ALTER TYPE "InterviewRoundStatus" RENAME VALUE 'scheduled' TO 'SCHEDULED';
ALTER TYPE "InterviewRoundStatus" RENAME VALUE 'completed' TO 'COMPLETED';
ALTER TYPE "InterviewRoundStatus" RENAME VALUE 'cancelled' TO 'CANCELLED';
ALTER TYPE "InterviewRoundStatus" RENAME VALUE 'no_show' TO 'NO_SHOW';

-- Enum: InterviewResult
ALTER TYPE "InterviewResult" RENAME VALUE 'pass' TO 'PASS';
ALTER TYPE "InterviewResult" RENAME VALUE 'fail' TO 'FAIL';
ALTER TYPE "InterviewResult" RENAME VALUE 'pending' TO 'PENDING';
ALTER TYPE "InterviewResult" RENAME VALUE 'no_show' TO 'NO_SHOW';

-- Enum: BgcGroup
ALTER TYPE "BgcGroup" RENAME VALUE 'a' TO 'A';
ALTER TYPE "BgcGroup" RENAME VALUE 'b' TO 'B';
ALTER TYPE "BgcGroup" RENAME VALUE 'c' TO 'C';
ALTER TYPE "BgcGroup" RENAME VALUE 'd' TO 'D';

-- Enum: BgcStatus
ALTER TYPE "BgcStatus" RENAME VALUE 'pending' TO 'PENDING';
ALTER TYPE "BgcStatus" RENAME VALUE 'in_progress' TO 'IN_PROGRESS';
ALTER TYPE "BgcStatus" RENAME VALUE 'completed' TO 'COMPLETED';
ALTER TYPE "BgcStatus" RENAME VALUE 'passed' TO 'PASSED';
ALTER TYPE "BgcStatus" RENAME VALUE 'failed' TO 'FAILED';

-- Enum: RecruitmentOfferStatus
ALTER TYPE "RecruitmentOfferStatus" RENAME VALUE 'draft' TO 'DRAFT';
ALTER TYPE "RecruitmentOfferStatus" RENAME VALUE 'sent' TO 'SENT';
ALTER TYPE "RecruitmentOfferStatus" RENAME VALUE 'accepted' TO 'ACCEPTED';
ALTER TYPE "RecruitmentOfferStatus" RENAME VALUE 'declined' TO 'DECLINED';
ALTER TYPE "RecruitmentOfferStatus" RENAME VALUE 'rescinded' TO 'RESCINDED';
ALTER TYPE "RecruitmentOfferStatus" RENAME VALUE 'expired' TO 'EXPIRED';

-- Enum: IntakeStatus
ALTER TYPE "IntakeStatus" RENAME VALUE 'received' TO 'RECEIVED';
ALTER TYPE "IntakeStatus" RENAME VALUE 'processed' TO 'PROCESSED';
ALTER TYPE "IntakeStatus" RENAME VALUE 'failed' TO 'FAILED';

-- Enum: RecruitmentFieldType
ALTER TYPE "RecruitmentFieldType" RENAME VALUE 'short_text' TO 'SHORT_TEXT';
ALTER TYPE "RecruitmentFieldType" RENAME VALUE 'paragraph' TO 'PARAGRAPH';

-- Enum: ConversationType
ALTER TYPE "ConversationType" RENAME VALUE 'direct' TO 'DIRECT';
ALTER TYPE "ConversationType" RENAME VALUE 'group' TO 'GROUP';

-- Enum: ChatMessageType
ALTER TYPE "ChatMessageType" RENAME VALUE 'text' TO 'TEXT';
ALTER TYPE "ChatMessageType" RENAME VALUE 'image' TO 'IMAGE';
ALTER TYPE "ChatMessageType" RENAME VALUE 'file' TO 'FILE';
