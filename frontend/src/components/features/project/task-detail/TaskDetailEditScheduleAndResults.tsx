import { DatePicker } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `TaskDetailEditScheduleAndResults`. */
export interface ITaskDetailEditScheduleAndResultsProps {
  taskStart: string
  setTaskStart: (v: string) => void
  taskDue: string
  setTaskDue: (v: string) => void
  taskEstimate: string
  setTaskEstimate: (v: string) => void
  resultNotes: string
  setResultNotes: (v: string) => void
  resultUrl: string
  setResultUrl: (v: string) => void
  resultTab: "report" | "optional"
  setResultTab: (v: "report" | "optional") => void
}

/**
 * Renders schedule date/estimate inputs and the deliverable results tab section
 * inside `TaskDetailEditDialog`.
 */
export function TaskDetailEditScheduleAndResults({
  taskStart,
  setTaskStart,
  taskDue,
  setTaskDue,
  taskEstimate,
  setTaskEstimate,
  resultNotes,
  setResultNotes,
  resultUrl,
  setResultUrl,
  resultTab,
  setResultTab,
}: ITaskDetailEditScheduleAndResultsProps) {
  const { t } = useLocale()

  return (
    <>
      {/* Schedule Fields */}
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="editStart" className="text-xs font-semibold text-muted-foreground">
            {t("project:tasksKanban.editDialog.startDateLabel")}
          </Label>
          <DatePicker
            id="editStart"
            value={taskStart || null}
            onChange={(val) => {
              setTaskStart(val || "")
            }}
            placeholder={t("project:tasksKanban.editDialog.startDatePlaceholder")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="editDue" className="text-xs font-semibold text-muted-foreground">
            {t("project:tasksKanban.editDialog.dueDateLabel")}
          </Label>
          <DatePicker
            id="editDue"
            value={taskDue || null}
            onChange={(val) => {
              setTaskDue(val || "")
            }}
            placeholder={t("project:tasksKanban.editDialog.dueDatePlaceholder")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="editEstimate" className="text-xs font-semibold text-muted-foreground">
            {t("project:tasksKanban.editDialog.estimateLabel")}
          </Label>
          <Input
            id="editEstimate"
            type="number"
            step="0.5"
            min="0"
            value={taskEstimate}
            onChange={(e) => {
              setTaskEstimate(e.target.value)
            }}
            className="rounded-full border-border"
          />
        </div>
      </div>

      {/* Results Tab Section */}
      <div className="space-y-3 border-t border-border/60 pt-3">
        <div className="text-xs font-bold text-foreground">
          {t("project:tasksKanban.editDialog.resultsTitle")}
        </div>
        <Tabs
          value={resultTab}
          onValueChange={(val) => {
            setResultTab(val as "report" | "optional")
          }}
          className="w-full animate-in fade-in duration-300"
        >
          <TabsList className="grid h-9 w-full grid-cols-2 rounded-full border border-border/40 bg-muted/60 p-1">
            <TabsTrigger value="report" className="rounded-full py-1 text-xs">
              {t("project:tasksKanban.editDialog.tabReport")}
            </TabsTrigger>
            <TabsTrigger value="optional" className="rounded-full py-1 text-xs">
              {t("project:tasksKanban.editDialog.tabOptional")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="report" className="space-y-3 pt-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="editResultUrl"
                className="text-xs font-semibold text-muted-foreground"
              >
                {t("project:tasksKanban.editDialog.resultUrlLabel")}
              </Label>
              <Input
                id="editResultUrl"
                type="text"
                placeholder={t("project:tasksKanban.editDialog.resultUrlPlaceholder")}
                value={resultUrl}
                onChange={(e) => {
                  setResultUrl(e.target.value)
                }}
                className="rounded-full border-border bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="editResultNotes"
                className="text-xs font-semibold text-muted-foreground"
              >
                {t("project:tasksKanban.editDialog.resultNotesLabel")}
              </Label>
              <RichTextEditor
                value={resultNotes}
                onChange={setResultNotes}
                placeholder={t("project:tasksKanban.editDialog.resultNotesPlaceholder")}
              />
            </div>
          </TabsContent>

          <TabsContent value="optional" className="pt-3">
            <div className="rounded-xl border border-border/40 bg-muted/20 p-4 text-center text-xs italic text-muted-foreground">
              {t("project:tasksKanban.editDialog.optionalNotice")}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
