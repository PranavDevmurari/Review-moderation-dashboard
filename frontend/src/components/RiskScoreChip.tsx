import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import { capitalize, getRiskLevel, riskLevelColor } from '../utils/reviewHelpers';

interface RiskScoreChipProps {
  riskScore: number;
}

export const RiskScoreChip = ({ riskScore }: RiskScoreChipProps) => {
  const riskLevel = getRiskLevel(riskScore);

  return (
    <Tooltip title={`${capitalize(riskLevel)} risk`}>
      <Chip
        label={riskScore}
        color={riskLevelColor[riskLevel]}
        size="small"
        variant={riskLevel === 'high' ? 'filled' : 'outlined'}
        sx={{ fontWeight: 600, minWidth: 48 }}
      />
    </Tooltip>
  );
};
