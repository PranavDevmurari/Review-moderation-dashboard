import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useAppDispatch } from '../store/hooks';
import { rejectReview } from '../store/reviewsSlice';
import type { Review } from '../types/reviewTypes';
import { applyServerErrors, reviewValidationRules } from '../utils/formHelpers';
import { truncateText } from '../utils/reviewHelpers';

interface RejectReviewFormValues {
  reason: string;
}

interface RejectReviewDialogProps {
  open: boolean;
  review: Review | null;
  onClose: () => void;
  onRejected: (review: Review) => void;
}

const quickReasons = [
  'Contains spam content',
  'Offensive or abusive language',
  'Not about the product',
  'Fake or misleading review',
];

export const RejectReviewDialog = ({ open, review, onClose, onRejected }: RejectReviewDialogProps) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { isSubmitting },
  } = useForm<RejectReviewFormValues>({ defaultValues: { reason: '' } });

  useEffect(() => {
    if (open) {
      reset({ reason: '' });
      setFormError(null);
    }
  }, [open, reset]);

  const onSubmit = async (values: RejectReviewFormValues) => {
    if (!review) return;
    setFormError(null);

    const result = await dispatch(rejectReview({ id: review.id, reason: values.reason.trim() }));
    if (rejectReview.fulfilled.match(result)) {
      onRejected(result.payload);
      return;
    }
    setFormError(applyServerErrors(result.payload, setError, ['reason']));
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      {/* flex column so the buttons stay at the bottom in full-screen (mobile) mode */}
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0 }}
      >
        <DialogTitle>Reject review</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {formError && <Alert severity="error">{formError}</Alert>}

            {review && (
              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="caption" color="text.secondary">
                  {review.author} · product {review.productId}
                </Typography>
                <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                  {truncateText(review.text, 200)}
                </Typography>
              </Paper>
            )}

            <Controller
              name="reason"
              control={control}
              rules={reviewValidationRules.reason}
              render={({ field: { ref, ...field }, fieldState }) => (
                <TextField
                  {...field}
                  inputRef={ref}
                  label="Rejection reason"
                  placeholder="Why is this review being rejected?"
                  multiline
                  minRows={3}
                  fullWidth
                  required
                  autoFocus
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message ?? 'This reason is saved with the review'}
                />
              )}
            />

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {quickReasons.map((reason) => (
                <Chip
                  key={reason}
                  label={reason}
                  size="small"
                  variant="outlined"
                  onClick={() =>
                    setValue('reason', reason, { shouldValidate: true, shouldDirty: true })
                  }
                />
              ))}
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="error" disabled={isSubmitting}>
            {isSubmitting ? 'Rejecting…' : 'Reject review'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
