import { createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import { approveReview, createReview, rejectReview, updateReview } from './reviewsSlice';

export type NotificationSeverity = 'success' | 'error' | 'info' | 'warning';

interface NotificationState {
  open: boolean;
  message: string;
  severity: NotificationSeverity;
  key: number; // changes for every new message so the snackbar restarts its timer
}

const initialState: NotificationState = {
  open: false,
  message: '',
  severity: 'info',
  key: 0,
};

const show = (state: NotificationState, message: string, severity: NotificationSeverity) => {
  state.open = true;
  state.message = message;
  state.severity = severity;
  state.key += 1;
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    showNotification(
      state,
      action: PayloadAction<{ message: string; severity: NotificationSeverity }>,
    ) {
      show(state, action.payload.message, action.payload.severity);
    },
    hideNotification(state) {
      state.open = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createReview.fulfilled, (state, action) => {
        show(state, `Review created (risk score ${action.payload.riskScore})`, 'success');
      })
      .addCase(updateReview.fulfilled, (state, action) => {
        show(state, `Review updated (new risk score ${action.payload.riskScore})`, 'success');
      })
      .addCase(approveReview.fulfilled, (state) => {
        show(state, 'Review approved', 'success');
      })
      .addCase(rejectReview.fulfilled, (state) => {
        show(state, 'Review rejected', 'success');
      })
      .addMatcher(
        isAnyOf(
          createReview.rejected,
          updateReview.rejected,
          approveReview.rejected,
          rejectReview.rejected,
        ),
        (state, action) => {
          show(state, action.payload?.message ?? 'Request failed', 'error');
        },
      );
  },
});

export const { showNotification, hideNotification } = notificationSlice.actions;

export const notificationReducer = notificationSlice.reducer;
