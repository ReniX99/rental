export interface AvailableProductsFilter {
  startAt: Date;
  endAt: Date;
  categoryId?: string;
  name?: string;
  offset: number;
  limit: number;
}
