import React from 'react';
import { Goal } from '../types';

interface CenterGoalProps {
    goal: Goal;
    onSelect: (goal: Goal) => void;
    onContextMenu: (e: React.MouseEvent, goal: Goal) => void;
    onDoubleClick: () => void;
}

const CenterGoal: React.FC<CenterGoalProps> = ({ goal, onSelect, onContextMenu, onDoubleClick }) => {
    // Circumference for progress ring: 2 * PI * 66 approx 414
    const r = 66;
    const circumference = 2 * Math.PI * r;
    const strokeDashoffset = circumference - (goal.progress / 100) * circumference;

    return (
        <g 
            onClick={(e) => { e.stopPropagation(); onSelect(goal); }}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextMenu(e, goal); }}
            onDoubleClick={onDoubleClick}
            className="cursor-pointer hover:opacity-95 transition-opacity"
        >
            {/* Main White Circle */}
            <circle cx="300" cy="300" r="70" fill="white" className="shadow-sm" />
            
            {/* Center Text */}
            <text x="300" y="295" textAnchor="middle" fontWeight="bold" fontSize="14" fill="#111827">
                {goal.name.length > 15 ? goal.name.substring(0, 12) + '...' : goal.name}
            </text>
            <text x="300" y="315" textAnchor="middle" fontSize="10" fill="#6b7280">
                {Math.round(goal.progress)}% Done
            </text>

            {/* Decorative Progress Ring */}
             <circle cx="300" cy="300" r={r} fill="none" stroke="#e5e7eb" strokeWidth="4" />
             <circle 
                cx="300" 
                cy="300" 
                r={r} 
                fill="none" 
                stroke="#4b5563" 
                strokeWidth="4" 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 300 300)"
                className="transition-all duration-500 ease-out"
             />
        </g>
    );
};

export default CenterGoal;