/**
 * Generic Base Repository Interface
 * Defines standard CRUD operations for decoupling database access from business logic.
 * Follows SOLID (Dependency Inversion & Interface Segregation).
 */
export interface IBaseRepository<TDomain, TCreate = Partial<TDomain>, TUpdate = Partial<TDomain>> {
  /**
   * Finds a record by its unique ID.
   *
   * @param id - Primary CUID identifier of the entity.
   * @returns Matching domain entity or `null` when absent or soft-deleted.
   */
  findById(id: string): Promise<TDomain | null>

  /**
   * Finds a single record matching the query filter.
   *
   * @param filter - Key-value filter predicate applied to the repository query.
   * @returns First matching entity or `null`.
   */
  findOne(filter: Record<string, unknown>): Promise<TDomain | null>

  /**
   * Retrieves records matching the query filter.
   *
   * @param filter - Optional key-value filter predicate.
   * @returns Matching domain entities.
   */
  findAll(filter?: Record<string, unknown>): Promise<TDomain[]>

  /**
   * Creates a new record in the database.
   *
   * @param data - Validated creation payload.
   * @returns Newly persisted domain entity.
   */
  create(data: TCreate): Promise<TDomain>

  /**
   * Updates an existing record by ID.
   *
   * @param id - Primary CUID identifier of the entity to update.
   * @param data - Partial update payload.
   * @returns Updated domain entity or `null` if not found.
   */
  update(id: string, data: TUpdate): Promise<TDomain | null>

  /**
   * Deletes a record by ID.
   * @param id The unique identifier of the record to delete.
   * @returns A promise resolving to true if deleted, false otherwise.
   */
  delete(id: string): Promise<boolean>
}
