import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useAppDispatch } from '../store/hooks';
import { updateReview } from '../store/reviewsSlice';
import type { Review, UpdateReviewPayload } from '../types/reviewTypes';
import { applyServerErrors, reviewFieldLimits, reviewValidationRules } from '../utils/formHelpers';

interface EditReviewFormValues {
  text: string;
  rating: number | null;
}

interface EditReviewDialogProps {
  open: boolean;
  review: Review | null;
  onClose: () => void;
  onSaved: (review: Review) => void;
}

export const EditReviewDialog = ({ open, review, onClose, onSaved }: EditReviewDialogProps) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, isDirty },
  } = useForm<EditReviewFormValues>({ defaultValues: { text: '', rating: null } });

  // Load the selected review into the form every time the dialog opens
  useEffect(() => {
    if (open && review) {
      reset({ text: review.text, rating: review.rating });
      setFormError(null);
    }
  }, [open, review, reset]);

  const onSubmit = async (values: EditReviewFormValues) => {
    if (!review) return;
    setFormError(null);

    // Send only the fields that changed
    const changes: UpdateReviewPayload = {};
    const trimmedText = values.text.trim();
    if (trimmedText !== review.text) changes.text = trimmedText;
    if (values.rating !== null && values.rating !== review.rating) changes.rating = values.rating;

    if (Object.keys(changes).length === 0) {
      onClose();
      return;
    }

    const result = await dispatch(updateReview({ id: review.id, changes }));
    if (updateReview.fulfilled.match(result)) {
      onSaved(result.payload);
      return;
    }
    setFormError(applyServerErrors(result.payload, setError, ['text', 'rating']));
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
        <DialogTitle>Edit review</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3}>
            {formError && <Alert severity="error">{formError}</Alert>}

            {review && (
              <Typography variant="body2" color="text.secondary">
                {review.author} · product {review.productId}. The risk score is recalculated when you
                save.
              </Typography>
            )}

            <Controller
              name="rating"
              control={control}
              rules={reviewValidationRules.rating}
              render={({ field, fieldState }) => (
                <FormControl component="fieldset" error={Boolean(fieldState.error)}>
                  <FormLabel component="legend">Rating</FormLabel>
                  <Rating
                    name={field.name}
                    value={field.value}
                    onChange={(_event, value) => field.onChange(value)}
                    onBlur={field.onBlur}
                    size="large"
                  />
                  <FormHelperText>{fieldState.error?.message ?? 'Choose 1 to 5 stars'}</FormHelperText>
                </FormControl>
              )}
            />

            <Controller
              name="text"
              control={control}
              rules={reviewValidationRules.text}
              render={({ field: { ref, ...field }, fieldState }) => (
                <TextField
                  {...field}
                  inputRef={ref}
                  label="Review text"
                  multiline
                  minRows={4}
                  fullWidth
                  required
                  error={Boolean(fieldState.error)}
                  helperText={
                    fieldState.error?.message ??
                    `${field.value.length}/${reviewFieldLimits.maxTextLength} characters`
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={!isDirty || isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
