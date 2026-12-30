import { ISeedContext } from "./seed-context.ts"

export interface ISeeder {
  readonly name: string
  readonly order: number
  run(context: ISeedContext): Promise<Partial<ISeedContext>>
}
