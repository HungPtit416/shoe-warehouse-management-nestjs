export type PaginationResponse<T> = {
  data: T;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  [key: string]: any;
};

export abstract class CoreController {
  pagination<T>(response: PaginationResponse<T>) {
    return response;
  }
}
