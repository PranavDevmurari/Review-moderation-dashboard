import Link from '@mui/material/Link';
import Rating from '@mui/material/Rating';
import { alpha } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { Review } from '../types/reviewTypes';
import { formatDate, isHighRisk, truncateText } from '../utils/reviewHelpers';
import { ReviewActions, type ReviewActionHandlers } from './ReviewActions';
import { RiskScoreChip } from './RiskScoreChip';
import { StatusChip } from './StatusChip';

interface ReviewTableProps extends ReviewActionHandlers {
  reviews: Review[];
  busyReviewIds: string[];
}

const hideBelowLarge = { display: { xs: 'none', lg: 'table-cell' } };

export const ReviewTable = ({ reviews, busyReviewIds, ...handlers }: ReviewTableProps) => (
  <TableContainer>
    <Table size="small" aria-label="Reviews">
      <TableHead>
        <TableRow>
          <TableCell>Author</TableCell>
          <TableCell sx={hideBelowLarge}>Product</TableCell>
          <TableCell>Rating</TableCell>
          <TableCell>Review</TableCell>
          <TableCell align="center">Risk</TableCell>
          <TableCell>Status</TableCell>
          <TableCell sx={hideBelowLarge}>Created</TableCell>
          <TableCell align="right">Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {reviews.map((review) => {
          const highRisk = isHighRisk(review.riskScore);

          return (
            <TableRow
              key={review.id}
              hover
              sx={(theme) =>
                highRisk
                  ? {
                      backgroundColor: alpha(theme.palette.error.main, 0.1),
                      '&.MuiTableRow-hover:hover': {
                        backgroundColor: alpha(theme.palette.error.main, 0.16),
                      },
                      '& > td:first-of-type': {
                        boxShadow: `inset 4px 0 0 ${theme.palette.error.main}`,
                      },
                    }
                  : {}
              }
            >
              <TableCell sx={{ maxWidth: 180, wordBreak: 'break-word' }}>{review.author}</TableCell>
              <TableCell sx={hideBelowLarge}>{review.productId}</TableCell>
              <TableCell>
                <Rating value={review.rating} readOnly size="small" />
              </TableCell>
              <TableCell sx={{ maxWidth: 320 }}>
                <Link
                  component="button"
                  type="button"
                  underline="hover"
                  color="inherit"
                  onClick={() => handlers.onView(review)}
                  sx={{ textAlign: 'left', wordBreak: 'break-word' }}
                >
                  {truncateText(review.text)}
                </Link>
                {review.flags.length > 0 && (
                  <Typography variant="caption" color="error" display="block">
                    {review.flags.length} flag{review.flags.length > 1 ? 's' : ''}
                  </Typography>
                )}
              </TableCell>
              <TableCell align="center">
                <RiskScoreChip riskScore={review.riskScore} />
              </TableCell>
              <TableCell>
                <StatusChip status={review.status} />
              </TableCell>
              <TableCell sx={{ ...hideBelowLarge, whiteSpace: 'nowrap' }}>
                {formatDate(review.createdAt)}
              </TableCell>
              <TableCell align="right">
                <ReviewActions
                  review={review}
                  busy={busyReviewIds.includes(review.id)}
                  {...handlers}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  </TableContainer>
);
