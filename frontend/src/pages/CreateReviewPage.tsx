import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router';
import { RiskScoreChip } from '../components/RiskScoreChip';
import { useAppDispatch } from '../store/hooks';
import { createReview } from '../store/reviewsSlice';
import type { Review } from '../types/reviewTypes';
import { applyServerErrors, reviewFieldLimits, reviewValidationRules } from '../utils/formHelpers';

interface CreateReviewFormValues {
  productId: string;
  author: string;
  rating: number | null;
  text: string;
}

const emptyForm: CreateReviewFormValues = { productId: '', author: '', rating: null, text: '' };

const formFields = ['productId', 'author', 'rating', 'text'] as const;

// Quick test data so the risk scoring can be tried with one click
const exampleReviews: { label: string; values: CreateReviewFormValues }[] = [
  {
    label: 'Spam example',
    values: {
      productId: 'sku1',
      author: 'abc@example.com',
      rating: 2,
      text: 'THIS PRODUCT IS TERRIBLE!!! buy followers cheap',
    },
  },
  {
    label: 'Normal example',
    values: {
      productId: 'sku2',
      author: 'jane.doe@example.com',
      rating: 4,
      text: 'Solid build quality and the battery easily lasts two days of normal use.',
    },
  },
  {
    label: 'Short example',
    values: { productId: 'sku3', author: 'sam', rating: 5, text: 'Looooove it!!!!' },
  },
];

export const CreateReviewPage = () => {
  const dispatch = useAppDispatch();
  const [formError, setFormError] = useState<string | null>(null);
  const [createdReview, setCreatedReview] = useState<Review | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting },
  } = useForm<CreateReviewFormValues>({ defaultValues: emptyForm });

  const onSubmit = async (values: CreateReviewFormValues) => {
    setFormError(null);
    setCreatedReview(null);

    const result = await dispatch(
      createReview({
        productId: values.productId.trim(),
        author: values.author.trim(),
        rating: values.rating ?? 0,
        text: values.text.trim(),
      }),
    );

    if (createReview.fulfilled.match(result)) {
      setCreatedReview(result.payload);
      reset(emptyForm);
      return;
    }
    setFormError(applyServerErrors(result.payload, setError, formFields));
  };

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <Button component={RouterLink} to="/" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        Back to reviews
      </Button>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h5" component="h1" fontWeight={600} gutterBottom>
          Create review
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          New reviews are saved as pending. The risk score and flags are calculated by the server.
        </Typography>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Fill with:
          </Typography>
          {exampleReviews.map((example) => (
            <Chip
              key={example.label}
              label={example.label}
              size="small"
              variant="outlined"
              onClick={() => {
                reset(example.values);
                setFormError(null);
              }}
            />
          ))}
        </Stack>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack spacing={3}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Controller
                name="productId"
                control={control}
                rules={reviewValidationRules.productId}
                render={({ field: { ref, ...field }, fieldState }) => (
                  <TextField
                    {...field}
                    inputRef={ref}
                    label="Product ID"
                    placeholder="e.g. sku1"
                    fullWidth
                    required
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message ?? ' '}
                  />
                )}
              />
              <Controller
                name="author"
                control={control}
                rules={reviewValidationRules.author}
                render={({ field: { ref, ...field }, fieldState }) => (
                  <TextField
                    {...field}
                    inputRef={ref}
                    label="Author"
                    placeholder="e.g. abc@example.com"
                    fullWidth
                    required
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message ?? ' '}
                  />
                )}
              />
            </Stack>

            <Controller
              name="rating"
              control={control}
              rules={reviewValidationRules.rating}
              render={({ field, fieldState }) => (
                <FormControl component="fieldset" error={Boolean(fieldState.error)} required>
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

            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button
                onClick={() => {
                  reset(emptyForm);
                  setFormError(null);
                }}
                disabled={isSubmitting}
              >
                Clear
              </Button>
              <Button type="submit" variant="contained" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting…' : 'Submit review'}
              </Button>
            </Stack>
          </Stack>
        </form>
      </Paper>

      {createdReview && (
        <Alert
          severity={createdReview.flags.length > 0 ? 'warning' : 'success'}
          sx={{ mt: 3 }}
          action={
            <Button color="inherit" size="small" component={RouterLink} to="/">
              View list
            </Button>
          }
        >
          <AlertTitle>Review saved as pending</AlertTitle>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="body2">Risk score:</Typography>
            <RiskScoreChip riskScore={createdReview.riskScore} />
          </Stack>
          {createdReview.flags.length === 0 ? (
            <Typography variant="body2">No risk flags.</Typography>
          ) : (
            <List dense disablePadding>
              {createdReview.flags.map((flag) => (
                <ListItem key={flag} disableGutters>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <WarningAmberIcon color="warning" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={flag} />
                </ListItem>
              ))}
            </List>
          )}
        </Alert>
      )}
    </Box>
  );
};
