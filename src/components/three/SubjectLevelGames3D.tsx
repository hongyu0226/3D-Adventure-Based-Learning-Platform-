import React from 'react';
import { CharacterAppearance, DifficultyLevel } from '../../types/learniverse';
import { resolveEggyStageConfig } from '../../data/eggyStageMatrix';
import { EggyPartyStage3D } from './EggyPartyStage3D';

export interface SubjectGame3DProps {
  appearance: CharacterAppearance;
  totalStages: number;
  currentStageIndex: number;
  isModalOpen: boolean;
  unitOrder?: number;
  difficulty?: DifficultyLevel | 'full' | 'boss';
  onTriggerStage: (stageIdx: number) => void;
}

/** 1. 國語專屬 3D 蛋仔知識推理密室（依章節與難度呈現不同糖果機關設計） */
export const DetectiveGame3D: React.FC<SubjectGame3DProps> = ({
  unitOrder = 1,
  difficulty = 'basic',
  ...props
}) => {
  const config = resolveEggyStageConfig('chinese', unitOrder, difficulty);
  return <EggyPartyStage3D config={config} subjectId="chinese" {...props} />;
};

/** 2. 英文專屬 3D 蛋仔尋寶逃脫闖關賽 */
export const TreasureEscapeGame3D: React.FC<SubjectGame3DProps> = ({
  unitOrder = 1,
  difficulty = 'basic',
  ...props
}) => {
  const config = resolveEggyStageConfig('english', unitOrder, difficulty);
  return <EggyPartyStage3D config={config} subjectId="english" {...props} />;
};

/** 3. 社會專屬 3D 蛋仔時光策略競技壇 */
export const StrategyArenaGame3D: React.FC<SubjectGame3DProps & { consensusPct?: number }> = ({
  unitOrder = 1,
  difficulty = 'basic',
  consensusPct = 65,
  ...props
}) => {
  const config = resolveEggyStageConfig('social', unitOrder, difficulty);
  return <EggyPartyStage3D config={config} subjectId="social" extraMetric={consensusPct} {...props} />;
};

/** 4. 自然專屬 3D 蛋仔科學實驗逃脫密室 */
export const ScienceEscapeGame3D: React.FC<SubjectGame3DProps> = ({
  unitOrder = 1,
  difficulty = 'basic',
  ...props
}) => {
  const config = resolveEggyStageConfig('science', unitOrder, difficulty);
  return <EggyPartyStage3D config={config} subjectId="science" {...props} />;
};
