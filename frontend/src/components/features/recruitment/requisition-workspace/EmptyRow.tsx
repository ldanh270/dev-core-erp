/** Props accepted by `EmptyRow`. */
export interface IEmptyRowProps {
  visible: boolean
  message: string
}

/** Placeholder row rendered inside requisition workspace tables when datasets are empty. */
export function EmptyRow({ visible, message }: IEmptyRowProps) {
  if (!visible) return null

  return (
    <tr>
      <td colSpan={4} className="p-10 text-center text-muted-foreground">
        {message}
      </td>
    </tr>
  )
}
