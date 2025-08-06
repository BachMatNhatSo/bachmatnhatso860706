

import React, { useState } from 'react';
import { CharacterStats, CharacterStat, Skill } from '../../types';
import Button from '../ui/Button';

interface CharacterSheetProps {
    stats: CharacterStats;
    playerSkills: Skill[];
    onAcquireSkill: (statName: string) => void;
    onAddManualStat: (statName: string) => void;
    isLoading: boolean;
}

const StatItem: React.FC<{ label: string; stat: CharacterStat; onAcquire?: () => void; isLoading: boolean; acquireButtonText?: string; }> = ({ label, stat, onAcquire, isLoading, acquireButtonText }) => (
    <div className="grid grid-cols-12 gap-x-2 items-center py-2 px-3 odd:bg-white/5 min-h-[44px]">
        <span className="col-span-5 text-sm font-semibold text-[#a08cb6]" title={label}>{label}</span>
        <div className="col-span-7 flex items-center justify-end text-right gap-x-3">
            <span className="text-base font-bold text-white break-words">{String(stat.value)}</span>
            {stat.duration && (
                <span className="text-xs font-mono text-cyan-400 whitespace-nowrap">({stat.duration} lượt)</span>
            )}
            {onAcquire && acquireButtonText && (
                <Button 
                    onClick={onAcquire}
                    disabled={isLoading}
                    className="!w-auto !py-0.5 !px-2 !text-xs flex-shrink-0"
                    variant="secondary"
                >
                    {acquireButtonText}
                </Button>
            )}
        </div>
    </div>
);

const CharacterSheet: React.FC<CharacterSheetProps> = ({ stats, playerSkills, onAcquireSkill, onAddManualStat, isLoading }) => {
    const [isAddingStat, setIsAddingStat] = useState(false);
    const [newStatName, setNewStatName] = useState('');

    const handleAddStat = () => {
        if (newStatName.trim()) {
            onAddManualStat(newStatName.trim());
            setNewStatName('');
            setIsAddingStat(false);
        }
    };
    
    return (
        <div>
            <h2 className="text-xl font-bold text-center text-white p-4 border-b-2 border-[#3a2d47] flex-shrink-0" style={{textShadow: '0 0 5px rgba(224, 37, 133, 0.7)'}}>
                Thông Tin Nhân Vật
            </h2>
            <div className="p-2">
                <div className="space-y-1">
                    {Object.entries(stats).map(([key, stat]) => {
                        let isAcquirable = false;
                        let skillNameToAcquire = '';
                        let acquireButtonText: string | undefined = undefined;

                        // Case 1: Manually added, unexplored stat.
                        if (stat.value === 'Chưa khám phá') {
                            isAcquirable = true;
                            acquireButtonText = 'Yêu Cầu Lĩnh Ngộ';
                            skillNameToAcquire = key;
                        }
                        // Case 2: The stat is a stashed, unlearned manual ("Bí kíp").
                        else if (key.startsWith('Bí kíp:') && stat.value === 'Chưa học') {
                            isAcquirable = true;
                            acquireButtonText = 'Lĩnh Ngộ';
                            // This regex removes all "Bí kíp: " prefixes to get the base skill name
                            skillNameToAcquire = key.replace(/(Bí kíp:\s*)+/g, '');
                        } 
                        // Case 3: The stat is a potential base skill that can be learned for the first time (backward compatibility).
                        else {
                            const isBikip = key.startsWith('Bí kíp:');
                            const isPotentialBaseSkill = 
                                (key.includes('Chi Lực') || key.includes('Long Hồn Quả')) && 
                                !key.startsWith('Lĩnh ngộ:') && 
                                !isBikip;

                            if (isPotentialBaseSkill) {
                                // Check if any learned or stashed version of THIS base skill exists.
                                const hasExistingVersion = Object.keys(stats).some(sKey => 
                                    (sKey.startsWith('Lĩnh ngộ:') || sKey.startsWith('Bí kíp:')) && sKey.includes(key)
                                );

                                if (!hasExistingVersion) {
                                    isAcquirable = true;
                                    acquireButtonText = 'Lĩnh Ngộ';
                                    skillNameToAcquire = key;
                                }
                            }
                        }

                         return (
                            <StatItem 
                                key={key} 
                                label={key} 
                                stat={stat} 
                                onAcquire={isAcquirable ? () => onAcquireSkill(skillNameToAcquire) : undefined}
                                isLoading={isLoading}
                                acquireButtonText={acquireButtonText}
                            />
                         );
                    })}
                </div>
            </div>
            <div className="p-4 border-t-2 border-[#3a2d47]">
                {!isAddingStat ? (
                    <Button
                        onClick={() => setIsAddingStat(true)}
                        variant="secondary"
                        className="!text-sm !py-2"
                    >
                        Thêm Trạng Thái/Vật Phẩm Mới
                    </Button>
                ) : (
                    <div className="space-y-3 animate-fade-in-fast">
                        <p className="text-sm text-center text-[#a08cb6]">Nhập tên trạng thái hoặc vật phẩm bạn tin rằng nhân vật đã nhận được nhưng chưa xuất hiện ở đây.</p>
                        <div className="flex items-center gap-2">
                             <input
                                type="text"
                                placeholder="VD: Bí Kíp Cổ..."
                                value={newStatName}
                                onChange={(e) => setNewStatName(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleAddStat(); }}
                                className="flex-grow bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-[#a08cb6]/50 focus:outline-none focus:ring-2 focus:ring-[#e02585] focus:border-[#e02585] transition-all px-3 py-2 text-sm"
                            />
                            <Button onClick={handleAddStat} disabled={!newStatName.trim() || isLoading} className="!w-auto !py-1.5 !px-3 !text-sm">Thêm</Button>
                            <Button onClick={() => setIsAddingStat(false)} variant="secondary" className="!w-auto !py-1.5 !px-3 !text-sm">Hủy</Button>
                        </div>
                    </div>
                )}
            </div>
             <style>{`
                @keyframes fade-in-fast {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in-fast {
                    animation: fade-in-fast 0.3s ease-out forwards;
                }
             `}</style>
        </div>
    );
};

export default CharacterSheet;