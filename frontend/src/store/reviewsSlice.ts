import { createAsyncThunk, createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import { reviewApi } from '../api/reviewApi';
import type { ApiError } from '../types/apiTypes';
import type {
  CreateReviewPayload,
  PaginatedResponse,
  Review,
  ReviewQuery,
  StatusFilter,
  UpdateReviewPayload,
} from '../types/reviewTypes';
import { toApiError } from '../utils/apiError';

type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface ReviewsState {
  items: Review[];
  total: number;
  query: ReviewQuery;
  listStatus: LoadStatus;
  listError: string | null;
  latestListRequestId: string | null;
  busyReviewIds: string[]; // reviews with an edit/approve/reject request in progress
}

export const defaultFlaggedThreshold = 60;

const initialState: ReviewsState = {
  items: [],
  total: 0,
  query: {
    page: 1,
    limit: 10,
    status: 'all',
    flaggedOnly: false,
    scoreGt: defaultFlaggedThreshold,
  },
  listStatus: 'idle',
  listError: null,
  latestListRequestId: null,
  busyReviewIds: [],
};

interface ThunkConfig {
  rejectValue: ApiError;
}

// ---------- Async thunks (API calls) ----------

export const fetchReviews = createAsyncThunk<PaginatedResponse<Review>, ReviewQuery, ThunkConfig>(
  'reviews/fetchReviews',
  async (query, { rejectWithValue }) => {
    try {
      const status = query.status === 'all' ? undefined : query.status;
      if (query.flaggedOnly) {
        return await reviewApi.getFlaggedReviews({
          page: query.page,
          limit: query.limit,
          status,
          scoreGt: query.scoreGt,
        });
      }
      return await reviewApi.getReviews({ page: query.page, limit: query.limit, status });
    } catch (error) {
      return rejectWithValue(toApiError(error));
    }
  },
);

export const createReview = createAsyncThunk<Review, CreateReviewPayload, ThunkConfig>(
  'reviews/createReview',
  async (payload, { rejectWithValue }) => {
    try {
      return await reviewApi.createReview(payload);
    } catch (error) {
      return rejectWithValue(toApiError(error));
    }
  },
);

export const updateReview = createAsyncThunk<
  Review,
  { id: string; changes: UpdateReviewPayload },
  ThunkConfig
>('reviews/updateReview', async ({ id, changes }, { rejectWithValue }) => {
  try {
    return await reviewApi.updateReview(id, changes);
  } catch (error) {
    return rejectWithValue(toApiError(error));
  }
});

export const approveReview = createAsyncThunk<Review, { id: string }, ThunkConfig>(
  'reviews/approveReview',
  async ({ id }, { rejectWithValue }) => {
    try {
      return await reviewApi.approveReview(id);
    } catch (error) {
      return rejectWithValue(toApiError(error));
    }
  },
);

export const rejectReview = createAsyncThunk<Review, { id: string; reason: string }, ThunkConfig>(
  'reviews/rejectReview',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      return await reviewApi.rejectReview(id, reason);
    } catch (error) {
      return rejectWithValue(toApiError(error));
    }
  },
);

// ---------- Slice ----------

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.query.page = action.payload;
    },
    setLimit(state, action: PayloadAction<number>) {
      state.query.limit = action.payload;
      state.query.page = 1;
    },
    setStatusFilter(state, action: PayloadAction<StatusFilter>) {
      state.query.status = action.payload;
      state.query.page = 1;
    },
    setFlaggedOnly(state, action: PayloadAction<boolean>) {
      state.query.flaggedOnly = action.payload;
      state.query.page = 1;
    },
    setScoreThreshold(state, action: PayloadAction<number>) {
      state.query.scoreGt = action.payload;
      state.query.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviews.pending, (state, action) => {
        state.listStatus = 'loading';
        state.listError = null;
        state.latestListRequestId = action.meta.requestId;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        // Ignore answers to older requests (e.g. user clicked through pages quickly)
        if (action.meta.requestId !== state.latestListRequestId) return;
        state.items = action.payload.data;
        state.total = action.payload.total;
        state.listStatus = 'succeeded';
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        if (action.meta.requestId !== state.latestListRequestId) return;
        state.listStatus = 'failed';
        state.listError = action.payload?.message ?? 'Could not load reviews';
      })
      .addMatcher(
        isAnyOf(updateReview.pending, approveReview.pending, rejectReview.pending),
        (state, action) => {
          state.busyReviewIds.push(action.meta.arg.id);
        },
      )
      .addMatcher(
        isAnyOf(updateReview.fulfilled, approveReview.fulfilled, rejectReview.fulfilled),
        (state, action) => {
          const updatedReview = action.payload;
          state.items = state.items.map((review) =>
            review.id === updatedReview.id ? updatedReview : review,
          );
          state.busyReviewIds = state.busyReviewIds.filter((id) => id !== action.meta.arg.id);
        },
      )
      .addMatcher(
        isAnyOf(updateReview.rejected, approveReview.rejected, rejectReview.rejected),
        (state, action) => {
          state.busyReviewIds = state.busyReviewIds.filter((id) => id !== action.meta.arg.id);
        },
      );
  },
});

export const { setPage, setLimit, setStatusFilter, setFlaggedOnly, setScoreThreshold } =
  reviewsSlice.actions;

export const reviewsReducer = reviewsSlice.reducer;
