import React from 'react';
import { CharacterAppearance, DifficultyLevel } from '../../types/learniverse';
import { resolveEggyStageConfig } from '../../data/eggyStageMatrix';
import { EggyPartyStage3D } from './EggyPartyStage3D';

interface ParkourTrack3DProps {
  appearance: CharacterAppearance;
  totalGates: number;
  currentGateIndex: number;
  isQuestionOpen: boolean;
  unitOrder?: number;
  difficulty?: DifficultyLevel | 'full' | 'boss';
  onReachGate: (gateIdx: number) => void;
}

/** 數學專屬 3D 蛋仔知識跑酷舞台（依章節與難度自動切換扇形／大轉盤／加速帶跑道） */
export const ParkourTrack3D: React.FC<ParkourTrack3DProps> = ({
  appearance,
  totalGates,
  currentGateIndex,
  isQuestionOpen,
  unitOrder = 1,
  difficulty = 'basic',
  onReachGate,
}) => {
  const config = resolveEggyStageConfig('math', unitOrder, difficulty);
  return (
    <EggyPartyStage3D
      config={config}
      subjectId="math"
      appearance={appearance}
      totalStages={totalGates}
      currentStageIndex={currentGateIndex}
      isModalOpen={isQuestionOpen}
      onTriggerStage={onReachGate}
    />
  );
};
