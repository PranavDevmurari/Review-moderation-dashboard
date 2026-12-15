import Chip from '@mui/material/Chip';
import type { ReviewStatus } from '../types/reviewTypes';
import { capitalize, statusColor } from '../utils/reviewHelpers';

interface StatusChipProps {
  status: ReviewStatus;
}

export const StatusChip = ({ status }: StatusChipProps) => (
  <Chip label={capitalize(status)} color={statusColor[status]} size="small" variant="outlined" />
);
