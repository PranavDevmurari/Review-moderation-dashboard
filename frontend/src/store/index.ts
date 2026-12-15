import { configureStore } from '@reduxjs/toolkit';
import { notificationReducer } from './notificationSlice';
import { reviewsReducer } from './reviewsSlice';

export const store = configureStore({
  reducer: {
    reviews: reviewsReducer,
    notification: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
