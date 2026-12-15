import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/AppLayout';
import { CreateReviewPage } from './pages/CreateReviewPage';
import { ReviewListPage } from './pages/ReviewListPage';

export const App = () => (
  <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<ReviewListPage />} />
      <Route path="reviews/new" element={<CreateReviewPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);
