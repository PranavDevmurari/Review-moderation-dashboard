import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { ReactNode } from 'react';
import type { Review } from '../types/reviewTypes';
import { capitalize, formatDate, getRiskLevel } from '../utils/reviewHelpers';
import { RiskScoreChip } from './RiskScoreChip';
import { StatusChip } from './StatusChip';

interface ReviewDetailsDialogProps {
  open: boolean;
  review: Review | null;
  busy: boolean;
  onClose: () => void;
  onEdit: (review: Review) => void;
  onApprove: (review: Review) => void;
  onReject: (review: Review) => void;
}

const DetailRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} alignItems={{ sm: 'center' }}>
    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 130 }}>
      {label}
    </Typography>
    <Box sx={{ wordBreak: 'break-word' }}>{children}</Box>
  </Stack>
);

export const ReviewDetailsDialog = ({
  open,
  review,
  busy,
  onClose,
  onEdit,
  onApprove,
  onReject,
}: ReviewDetailsDialogProps) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      <DialogTitle>Review details</DialogTitle>

      {review && (
        <DialogContent dividers>
          <Stack spacing={1.5}>
            <DetailRow label="Review ID">
              <Typography variant="body2" fontFamily="monospace">
                {review.id}
              </Typography>
            </DetailRow>
            <DetailRow label="Product ID">{review.productId}</DetailRow>
            <DetailRow label="Author">{review.author}</DetailRow>
            <DetailRow label="Rating">
              <Stack direction="row" spacing={1} alignItems="center">
                <Rating value={review.rating} readOnly size="small" />
                <Typography variant="body2">({review.rating}/5)</Typography>
              </Stack>
            </DetailRow>
            <DetailRow label="Status">
              <StatusChip status={review.status} />
            </DetailRow>
            <DetailRow label="Risk score">
              <Stack direction="row" spacing={1} alignItems="center">
                <RiskScoreChip riskScore={review.riskScore} />
                <Typography variant="body2" color="text.secondary">
                  {capitalize(getRiskLevel(review.riskScore))} risk
                </Typography>
              </Stack>
            </DetailRow>
            <DetailRow label="Created">{formatDate(review.createdAt)}</DetailRow>
            <DetailRow label="Last updated">{formatDate(review.updatedAt)}</DetailRow>

            {review.moderatorReason && (
              <Alert severity="error" variant="outlined">
                <strong>Rejection reason:</strong> {review.moderatorReason}
              </Alert>
            )}

            <Divider />

            <Typography variant="subtitle2">Review text</Typography>
            <Paper variant="outlined" sx={{ p: 2, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {review.text}
            </Paper>

            <Typography variant="subtitle2">Flags ({review.flags.length})</Typography>
            {review.flags.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No risk flags for this review.
              </Typography>
            ) : (
              <List dense disablePadding>
                {review.flags.map((flag) => (
                  <ListItem key={flag} disableGutters>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <WarningAmberIcon color="warning" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={flag} />
                  </ListItem>
                ))}
              </List>
            )}
          </Stack>
        </DialogContent>
      )}

      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={onClose}>Close</Button>
        {review && (
          <>
            <Button variant="outlined" disabled={busy} onClick={() => onEdit(review)}>
              Edit
            </Button>
            <Button
              variant="outlined"
              color="error"
              disabled={busy || review.status === 'rejected'}
              onClick={() => onReject(review)}
            >
              Reject
            </Button>
            <Button
              variant="contained"
              color="success"
              disabled={busy || review.status === 'approved'}
              onClick={() => onApprove(review)}
            >
              Approve
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};
