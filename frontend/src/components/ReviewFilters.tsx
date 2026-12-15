import RefreshIcon from '@mui/icons-material/Refresh';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import type { StatusFilter } from '../types/reviewTypes';

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const scoreThresholdOptions = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];

interface ReviewFiltersProps {
  status: StatusFilter;
  flaggedOnly: boolean;
  scoreGt: number;
  loading: boolean;
  onStatusChange: (status: StatusFilter) => void;
  onFlaggedOnlyChange: (flaggedOnly: boolean) => void;
  onScoreGtChange: (scoreGt: number) => void;
  onRefresh: () => void;
}

export const ReviewFilters = ({
  status,
  flaggedOnly,
  scoreGt,
  loading,
  onStatusChange,
  onFlaggedOnlyChange,
  onScoreGtChange,
  onRefresh,
}: ReviewFiltersProps) => (
  <Stack
    direction={{ xs: 'column', sm: 'row' }}
    spacing={2}
    alignItems={{ xs: 'stretch', sm: 'center' }}
    flexWrap="wrap"
    useFlexGap
  >
    <TextField
      select
      size="small"
      label="Status"
      value={status}
      onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
      sx={{ minWidth: 170 }}
    >
      {statusOptions.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>

    <FormControlLabel
      control={
        <Switch
          checked={flaggedOnly}
          onChange={(event) => onFlaggedOnlyChange(event.target.checked)}
        />
      }
      label="Flagged only"
    />

    <TextField
      select
      size="small"
      label="Risk score greater than"
      value={scoreGt}
      disabled={!flaggedOnly}
      onChange={(event) => onScoreGtChange(Number(event.target.value))}
      sx={{ minWidth: 200 }}
    >
      {scoreThresholdOptions.map((threshold) => (
        <MenuItem key={threshold} value={threshold}>
          {threshold}
        </MenuItem>
      ))}
    </TextField>

    <Box sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }} />

    <Button variant="outlined" startIcon={<RefreshIcon />} onClick={onRefresh} disabled={loading}>
      Refresh
    </Button>
  </Stack>
);
