import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import TablePagination from '@mui/material/TablePagination';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { EditReviewDialog } from '../components/EditReviewDialog';
import { RejectReviewDialog } from '../components/RejectReviewDialog';
import { ReviewCardList } from '../components/ReviewCardList';
import { ReviewDetailsDialog } from '../components/ReviewDetailsDialog';
import { ReviewFilters } from '../components/ReviewFilters';
import { ReviewTable } from '../components/ReviewTable';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  approveReview,
  fetchReviews,
  setFlaggedOnly,
  setLimit,
  setPage,
  setScoreThreshold,
  setStatusFilter,
} from '../store/reviewsSlice';
import type { Review } from '../types/reviewTypes';
import { highRiskThreshold } from '../utils/reviewHelpers';

type DialogName = 'details' | 'edit' | 'reject';

const rowsPerPageOptions = [5, 10, 20, 50];

export const ReviewListPage = () => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true });

  const { items, total, query, listStatus, listError, busyReviewIds } = useAppSelector(
    (state) => state.reviews,
  );

  const [activeDialog, setActiveDialog] = useState<DialogName | null>(null);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  // Always show the latest copy of the selected review (e.g. after approving it)
  const currentReview = items.find((review) => review.id === selectedReview?.id) ?? selectedReview;

  // Server-side pagination: every change of page / limit / filters loads that page from the API
  const loadReviews = useCallback(() => {
    void dispatch(fetchReviews(query));
  }, [dispatch, query]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  // If the current page no longer exists (e.g. its last review was rejected while filtering), go back
  const lastPage = Math.max(1, Math.ceil(total / query.limit));
  useEffect(() => {
    if (listStatus === 'succeeded' && query.page > lastPage) {
      dispatch(setPage(lastPage));
    }
  }, [dispatch, listStatus, query.page, lastPage]);

  const openDialog = (dialog: DialogName, review: Review) => {
    setSelectedReview(review);
    setActiveDialog(dialog);
  };

  const closeDialog = () => setActiveDialog(null);

  const handleApprove = async (review: Review) => {
    const result = await dispatch(approveReview({ id: review.id }));
    if (approveReview.fulfilled.match(result)) {
      loadReviews();
    }
  };

  const handleSaved = () => {
    closeDialog();
    loadReviews();
  };

  const actionHandlers = {
    onView: (review: Review) => openDialog('details', review),
    onEdit: (review: Review) => openDialog('edit', review),
    onReject: (review: Review) => openDialog('reject', review),
    onApprove: (review: Review) => void handleApprove(review),
  };

  const isLoading = listStatus === 'loading';
  const showEmptyState = listStatus === 'succeeded' && items.length === 0;

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" component="h1" fontWeight={600}>
            Review moderation
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {total} review{total === 1 ? '' : 's'} · red rows have a risk score above{' '}
            {highRiskThreshold}
          </Typography>
        </Box>
        <Button variant="contained" component={RouterLink} to="/reviews/new" startIcon={<AddIcon />}>
          New review
        </Button>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <ReviewFilters
          status={query.status}
          flaggedOnly={query.flaggedOnly}
          scoreGt={query.scoreGt}
          loading={isLoading}
          onStatusChange={(status) => dispatch(setStatusFilter(status))}
          onFlaggedOnlyChange={(flaggedOnly) => dispatch(setFlaggedOnly(flaggedOnly))}
          onScoreGtChange={(scoreGt) => dispatch(setScoreThreshold(scoreGt))}
          onRefresh={loadReviews}
        />
      </Paper>

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box sx={{ height: 4 }}>{isLoading && <LinearProgress />}</Box>

        {listStatus === 'failed' && (
          <Alert
            severity="error"
            sx={{ m: 2 }}
            action={
              <Button color="inherit" size="small" onClick={loadReviews}>
                Retry
              </Button>
            }
          >
            {listError}
          </Alert>
        )}

        {showEmptyState && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary" gutterBottom>
              No reviews found for these filters.
            </Typography>
            <Button component={RouterLink} to="/reviews/new" startIcon={<AddIcon />}>
              Create a review
            </Button>
          </Box>
        )}

        {items.length > 0 &&
          (isDesktop ? (
            <ReviewTable reviews={items} busyReviewIds={busyReviewIds} {...actionHandlers} />
          ) : (
            <ReviewCardList reviews={items} busyReviewIds={busyReviewIds} {...actionHandlers} />
          ))}

        <TablePagination
          component="div"
          count={total}
          page={Math.min(query.page, lastPage) - 1}
          rowsPerPage={query.limit}
          rowsPerPageOptions={rowsPerPageOptions}
          onPageChange={(_event, newPage) => dispatch(setPage(newPage + 1))}
          onRowsPerPageChange={(event) => dispatch(setLimit(Number(event.target.value)))}
          labelRowsPerPage={isDesktop ? 'Rows per page:' : 'Rows:'}
        />
      </Paper>

      <ReviewDetailsDialog
        open={activeDialog === 'details'}
        review={currentReview}
        busy={currentReview ? busyReviewIds.includes(currentReview.id) : false}
        onClose={closeDialog}
        onEdit={(review) => openDialog('edit', review)}
        onReject={(review) => openDialog('reject', review)}
        onApprove={(review) => void handleApprove(review)}
      />

      <EditReviewDialog
        open={activeDialog === 'edit'}
        review={currentReview}
        onClose={closeDialog}
        onSaved={handleSaved}
      />

      <RejectReviewDialog
        open={activeDialog === 'reject'}
        review={currentReview}
        onClose={closeDialog}
        onRejected={handleSaved}
      />
    </>
  );
};
