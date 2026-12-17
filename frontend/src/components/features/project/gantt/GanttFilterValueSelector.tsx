import { DatePicker, DateRangePicker } from "@/components/common"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TASK_PRIORITY, TASK_STATUS, TASK_TRACKER } from "@/config/entities/project.config"
import {
  FILTER_DEFINITIONS,
  GANTT_FILTER_KEY,
  GANTT_FILTER_OPERATOR,
  GANTT_FILTER_TYPE,
} from "@/constants/gantt.constants"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"

interface IGanttFilterValueSelectorProps {
  filterKey: string
  operator: string
  value: string
  assignees: { id: string; fullName: string }[]
  onChange: (val: string) => void
}

interface ISelectOption {
  value: string
  label: string
}

interface ISelectConfig {
  value: string
  options: ISelectOption[]
  onValueChange: (val: string) => void
}

const STATUS_OPTIONS: ISelectOption[] = [
  {
    value: TASK_STATUS.TODO,
    get label(): string {
      return i18n.t("project:ganttIssues.status.new")
    },
  },
  {
    value: TASK_STATUS.IN_PROGRESS,
    get label(): string {
      return i18n.t("project:ganttIssues.status.inProgress")
    },
  },
  {
    value: TASK_STATUS.IN_REVIEW,
    get label(): string {
      return i18n.t("project:ganttIssues.status.inReview")
    },
  },
  {
    value: TASK_STATUS.DONE,
    get label(): string {
      return i18n.t("project:ganttIssues.status.done")
    },
  },
  {
    value: TASK_STATUS.CANCELLED,
    get label(): string {
      return i18n.t("project:ganttIssues.status.cancelled")
    },
  },
  {
    value: TASK_STATUS.REOPENED,
    get label(): string {
      return i18n.t("project:ganttIssues.status.reopened")
    },
  },
]

const TRACKER_OPTIONS: ISelectOption[] = [
  {
    value: TASK_TRACKER.FEATURE,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.feature")
    },
  },
  {
    value: TASK_TRACKER.BUG,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.bug")
    },
  },
  {
    value: TASK_TRACKER.SUPPORT,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.support")
    },
  },
  {
    value: TASK_TRACKER.TASK,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.task")
    },
  },
  {
    value: TASK_TRACKER.MEETING,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.meeting")
    },
  },
  {
    value: TASK_TRACKER.TEST,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.test")
    },
  },
  {
    value: TASK_TRACKER.SUBTASK,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.subtask")
    },
  },
  {
    value: TASK_TRACKER.MANAGEMENT,
    get label(): string {
      return i18n.t("project:ganttIssues.trackers.management")
    },
  },
]

const PRIORITY_OPTIONS: ISelectOption[] = [
  {
    value: TASK_PRIORITY.LOW,
    get label(): string {
      return i18n.t("project:ganttIssues.priority.low")
    },
  },
  {
    value: TASK_PRIORITY.MEDIUM,
    get label(): string {
      return i18n.t("project:ganttIssues.priority.medium")
    },
  },
  {
    value: TASK_PRIORITY.HIGH,
    get label(): string {
      return i18n.t("project:ganttIssues.priority.high")
    },
  },
  {
    value: TASK_PRIORITY.URGENT,
    get label(): string {
      return i18n.t("project:ganttIssues.priority.urgent")
    },
  },
]

function resolveSelectConfig(
  filterKey: string,
  defType: string | undefined,
  operator: string,
  value: string,
  assignees: { id: string; fullName: string }[],
  onChange: (val: string) => void,
): ISelectConfig | null {
  let config: ISelectConfig | null = null
  const isLaOrKhongLa =
    operator === GANTT_FILTER_OPERATOR.LA || operator === GANTT_FILTER_OPERATOR.KHONG_LA
  const isOrIsNot =
    operator === GANTT_FILTER_OPERATOR.IS || operator === GANTT_FILTER_OPERATOR.IS_NOT

  if (filterKey === GANTT_FILTER_KEY.STATUS) {
    if (isLaOrKhongLa) {
      config = {
        value: value || TASK_STATUS.TODO,
        options: STATUS_OPTIONS,
        onValueChange: onChange,
      }
    }
  } else if (filterKey === GANTT_FILTER_KEY.TRACKER) {
    if (isOrIsNot) {
      config = {
        value: value || TASK_TRACKER.TASK,
        options: TRACKER_OPTIONS,
        onValueChange: onChange,
      }
    }
  } else if (filterKey === GANTT_FILTER_KEY.PRIORITY) {
    if (isOrIsNot) {
      config = {
        value: value || TASK_PRIORITY.MEDIUM,
        options: PRIORITY_OPTIONS,
        onValueChange: onChange,
      }
    }
  } else if (defType === GANTT_FILTER_TYPE.EMPLOYEE && isLaOrKhongLa) {
    config = {
      value: value || assignees[0]?.id || "none",
      options: assignees.map((a) => ({ value: a.id, label: a.fullName })),
      onValueChange: (val) => {
        onChange(val === "none" ? "" : val)
      },
    }
  }

  return config
}

/** Selector component for choosing filter values based on field data type. */
export function GanttFilterValueSelector({
  filterKey,
  operator,
  value,
  assignees,
  onChange,
}: IGanttFilterValueSelectorProps) {
  const { t } = useLocale()
  const def = Reflect.get(FILTER_DEFINITIONS, filterKey) as
    { label: string; type: string; group: string } | undefined

  const isStaticSelectKey =
    filterKey === GANTT_FILTER_KEY.STATUS ||
    filterKey === GANTT_FILTER_KEY.TRACKER ||
    filterKey === GANTT_FILTER_KEY.PRIORITY

  const selectConfig = def
    ? resolveSelectConfig(filterKey, def.type, operator, value, assignees, onChange)
    : null

  const isNoneOrAny =
    operator === GANTT_FILTER_OPERATOR.NONE || operator === GANTT_FILTER_OPERATOR.ANY

  const isDateHiddenOperator =
    operator === GANTT_FILTER_OPERATOR.ANY ||
    operator === GANTT_FILTER_OPERATOR.TODAY ||
    operator === GANTT_FILTER_OPERATOR.YESTERDAY ||
    operator === GANTT_FILTER_OPERATOR.OVERDUE

  const isDateDaysOperator =
    operator === GANTT_FILTER_OPERATOR.IN_DAYS || operator === GANTT_FILTER_OPERATOR.MORE_THAN_DAYS

  const [d1 = "", d2 = ""] = (value || "").split(",")

  return !def ? null : selectConfig ? (
    <Select value={selectConfig.value} onValueChange={selectConfig.onValueChange}>
      <SelectTrigger className="h-8 rounded-full border border-border/40 px-3 text-xs font-semibold bg-background min-w-30">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-xl">
        {selectConfig.options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ) : !isStaticSelectKey && def.type === GANTT_FILTER_TYPE.TEXT && !isNoneOrAny ? (
    <input
      type="text"
      value={value || ""}
      onChange={(e) => {
        onChange(e.target.value)
      }}
      className="h-8 rounded-full border border-border/40 px-3 text-xs focus:outline-none focus:border-primary bg-background"
    />
  ) : !isStaticSelectKey &&
    (def.type === GANTT_FILTER_TYPE.NUMBER || def.type === GANTT_FILTER_TYPE.PROGRESS) &&
    !isNoneOrAny ? (
    <input
      type="number"
      value={value || "0"}
      onChange={(e) => {
        onChange(e.target.value)
      }}
      className="h-8 rounded-full border border-border/40 px-3 text-xs focus:outline-none focus:border-primary bg-background w-16"
    />
  ) : !isStaticSelectKey && def.type === GANTT_FILTER_TYPE.DATE && !isDateHiddenOperator ? (
    isDateDaysOperator ? (
      <div className="flex items-center gap-1 font-semibold">
        <input
          type="number"
          value={value || "0"}
          onChange={(e) => {
            onChange(e.target.value)
          }}
          className="h-8 rounded-full border border-border/40 px-3 text-xs focus:outline-none focus:border-primary bg-background w-16"
        />
        <span>{t("project:ganttIssues.gantt.filters.daysAgo")}</span>
      </div>
    ) : operator === GANTT_FILTER_OPERATOR.BETWEEN ? (
      <DateRangePicker
        startDate={d1 || null}
        endDate={d2 || null}
        onChange={({ startDate, endDate }) => {
          onChange(`${startDate || ""},${endDate || ""}`)
        }}
        size="sm"
        placeholder={t("project:ganttIssues.gantt.filters.dateRangePlaceholder")}
      />
    ) : (
      <DatePicker
        value={value || null}
        onChange={(val) => {
          onChange(val || "")
        }}
        size="sm"
        placeholder={t("project:ganttIssues.gantt.filters.datePlaceholder")}
      />
    )
  ) : null
}
