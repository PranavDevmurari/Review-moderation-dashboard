import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { Review } from '../types/reviewTypes';
import { formatDate, isHighRisk, truncateText } from '../utils/reviewHelpers';
import { ReviewActions, type ReviewActionHandlers } from './ReviewActions';
import { RiskScoreChip } from './RiskScoreChip';
import { StatusChip } from './StatusChip';

interface ReviewCardListProps extends ReviewActionHandlers {
  reviews: Review[];
  busyReviewIds: string[];
}

// Used on small screens instead of the table
export const ReviewCardList = ({ reviews, busyReviewIds, ...handlers }: ReviewCardListProps) => (
  <Stack spacing={1.5} sx={{ p: 1.5 }}>
    {reviews.map((review) => {
      const highRisk = isHighRisk(review.riskScore);

      return (
        <Card
          key={review.id}
          variant="outlined"
          sx={(theme) =>
            highRisk
              ? {
                  backgroundColor: alpha(theme.palette.error.main, 0.1),
                  borderColor: theme.palette.error.main,
                  borderLeftWidth: 4,
                }
              : {}
          }
        >
          <CardContent sx={{ pb: 1 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
              <Box sx={{ minWidth: 0 }}>
                <Typography fontWeight={600} sx={{ wordBreak: 'break-word' }}>
                  {review.author}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Product: {review.productId}
                </Typography>
              </Box>
              <RiskScoreChip riskScore={review.riskScore} />
            </Stack>

            <Rating value={review.rating} readOnly size="small" sx={{ mt: 1 }} />

            <Link
              component="button"
              type="button"
              underline="hover"
              color="inherit"
              onClick={() => handlers.onView(review)}
              sx={{ display: 'block', textAlign: 'left', mt: 0.5, wordBreak: 'break-word' }}
            >
              {truncateText(review.text, 120)}
            </Link>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
              <StatusChip status={review.status} />
              {review.flags.length > 0 && (
                <Typography variant="caption" color="error">
                  {review.flags.length} flag{review.flags.length > 1 ? 's' : ''}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary">
                {formatDate(review.createdAt)}
              </Typography>
            </Stack>
          </CardContent>

          <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
            <ReviewActions
              review={review}
              busy={busyReviewIds.includes(review.id)}
              {...handlers}
            />
          </CardActions>
        </Card>
      );
    })}
  </Stack>
);
