import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import type { Review } from '../types/reviewTypes';

export interface ReviewActionHandlers {
  onView: (review: Review) => void;
  onEdit: (review: Review) => void;
  onApprove: (review: Review) => void;
  onReject: (review: Review) => void;
}

interface ReviewActionsProps extends ReviewActionHandlers {
  review: Review;
  busy: boolean;
}

export const ReviewActions = ({
  review,
  busy,
  onView,
  onEdit,
  onApprove,
  onReject,
}: ReviewActionsProps) => (
  <Stack direction="row" spacing={0.5}>
    <Tooltip title="View details">
      <IconButton size="small" aria-label="View details" onClick={() => onView(review)}>
        <VisibilityOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>

    <Tooltip title="Edit">
      <span>
        <IconButton size="small" aria-label="Edit" disabled={busy} onClick={() => onEdit(review)}>
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>

    <Tooltip title={review.status === 'approved' ? 'Already approved' : 'Approve'}>
      <span>
        <IconButton
          size="small"
          color="success"
          aria-label="Approve"
          disabled={busy || review.status === 'approved'}
          onClick={() => onApprove(review)}
        >
          <CheckCircleOutlineIcon fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>

    <Tooltip title={review.status === 'rejected' ? 'Already rejected' : 'Reject'}>
      <span>
        <IconButton
          size="small"
          color="error"
          aria-label="Reject"
          disabled={busy || review.status === 'rejected'}
          onClick={() => onReject(review)}
        >
          <BlockOutlinedIcon fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>
  </Stack>
);
