import { describe, expect, it } from "vitest"

import { computeStickyLayout, getStickyCellProps } from "../src/components/common/data-table-sticky"
import type { IDataTableColumn } from "../src/components/common/data-table.types"

interface ISampleRow {
  id: string
  name: string
  role: string
  status: string
}

const SAMPLE_COLUMNS: IDataTableColumn<ISampleRow>[] = [
  { id: "id", header: "ID", width: "120px" },
  { id: "name", header: "Name", width: "200px" },
  { id: "role", header: "Role", width: "160px" },
  { id: "status", header: "Status" },
]

describe("data-table-sticky", () => {
  it("should_pin_first_n_columns_when_numeric_sticky_columns_prop_is_provided", () => {
    const layout = computeStickyLayout(SAMPLE_COLUMNS, 2)

    expect(Array.from(layout.stickyColIds)).toEqual(["id", "name"])
    expect(layout.offsets).toEqual({ id: 0, name: 120 })
    expect(layout.lastStickyId).toBe("name")
    // 120 + 200 + 160 + 140 (fallback for status) = 620
    expect(layout.totalMinWidth).toBe(620)
  })

  it("should_merge_column_ids_prop_with_column_level_sticky_flags", () => {
    const cols: IDataTableColumn<ISampleRow>[] = [
      { id: "id", header: "ID", width: "100px", sticky: true },
      { id: "name", header: "Name", width: "180px" },
      { id: "role", header: "Role", width: "160px" },
    ]

    const layout = computeStickyLayout(cols, { columnIds: ["name"] })

    expect(Array.from(layout.stickyColIds)).toEqual(["id", "name"])
    expect(layout.offsets).toEqual({ id: 0, name: 100 })
    expect(layout.lastStickyId).toBe("name")
  })

  it("should_apply_divider_border_and_scroll_shadow_on_last_sticky_column", () => {
    const layout = computeStickyLayout(SAMPLE_COLUMNS, 2)

    const idleLast = getStickyCellProps(SAMPLE_COLUMNS[1], layout, {
      isStickyEnabled: true,
      isScrolledX: false,
    })
    const scrolledLast = getStickyCellProps(SAMPLE_COLUMNS[1], layout, {
      isStickyEnabled: true,
      isScrolledX: true,
    })

    expect(idleLast.className).toContain("border-r border-border")
    expect(idleLast.className).not.toContain("shadow-")
    expect(scrolledLast.className).toContain("border-r border-border")
    expect(scrolledLast.className).toContain("shadow-")
    expect(scrolledLast.style?.left).toBe("120px")
  })
})
