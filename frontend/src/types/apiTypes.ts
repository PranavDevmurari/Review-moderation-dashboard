export interface ApiErrorDetail {
  field: string;
  message: string;
}

// Every failed request is converted to this shape by the axios response interceptor
export interface ApiError {
  message: string;
  statusCode?: number;
  details?: ApiErrorDetail[];
}
