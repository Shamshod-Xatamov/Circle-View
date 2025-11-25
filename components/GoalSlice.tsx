
import React from 'react';
import { Goal } from '../types';
import { polarToCartesian, describeArc } from '../utils/geometry';

interface GoalSliceProps {
    goal: Goal;
    startAngle: number;
    endAngle: number;
    innerRadius: number;
    outerRadius: number;
    effectiveColor: string; // Calculated color (inherited)
    isSelected: boolean;
    isDimmed?: boolean;
    onSelect: (goal: Goal) => void;
    onContextMenu: (e: React.MouseEvent, goal: Goal) => void;
    onDoubleClick: (goal: Goal) => void;
}

const GoalSlice: React.FC<GoalSliceProps> = ({ 
    goal, 
    startAngle, 
    endAngle, 
    innerRadius, 
    outerRadius,
    effectiveColor,
    isSelected, 
    isDimmed = false,
    onSelect, 
    onContextMenu,
    onDoubleClick
}) => {
    // Visual Config
    const selectedStroke = "#3b82f6"; // blue-500
    const separatorStroke = "#ffffff"; // white separators

    // Goalscape logic: fill from outside in
    const thickness = outerRadius - innerRadius;
    const filledThickness = thickness * (goal.progress / 100);
    const fillInnerRadius = outerRadius - filledThickness;

    // Text Positioning
    const midAngle = startAngle + (endAngle - startAngle) / 2;
    const textRadius = innerRadius + thickness / 2;
    const textPos = polarToCartesian(300, 300, textRadius, midAngle);
    
    // Rotate text to be readable
    let rotation = midAngle;
    if (midAngle > 90 && midAngle < 270) rotation += 180;
    
    // Check text space
    const arcLength = (endAngle - startAngle);
    const showText = arcLength > 8; // Only show if arc is wide enough

    // Due Date Status
    const getStatusColor = () => {
        if (!goal.dueDate) return null;
        const due = new Date(goal.dueDate);
        const now = new Date();
        due.setHours(0,0,0,0);
        now.setHours(0,0,0,0);
        const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        
        if (diff < 0) return "#ef4444"; // Red (Overdue)
        if (diff <= 7) return "#eab308"; // Yellow (Warning)
        return null; 
    };
    const statusDotColor = getStatusColor();

    // Opacity Logic
    const containerClass = `cursor-pointer transition-all duration-300 ease-out ${
        isDimmed 
            ? 'opacity-20 grayscale hover:opacity-30' 
            : 'hover:opacity-90'
    }`;

    return (
        <g 
            onClick={(e) => { e.stopPropagation(); onSelect(goal); }} 
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextMenu(e, goal); }}
            onDoubleClick={(e) => { e.stopPropagation(); onDoubleClick(goal); }}
            className={containerClass}
        >
            {/* Background (The "Empty" area, now tinted with the goal color) */}
            <path 
                d={describeArc(300, 300, innerRadius, outerRadius, startAngle, endAngle)} 
                fill={effectiveColor} 
                fillOpacity={0.2} // Tinted background
                stroke={isSelected ? selectedStroke : separatorStroke} 
                strokeWidth={isSelected ? 3 : 1}
                className="transition-[stroke,stroke-width,fill] duration-200 ease-out"
                style={{ transitionProperty: 'stroke, stroke-width, fill' }} 
            />
            
            {/* Progress Fill (Outside In) - Solid Color */}
            {goal.progress > 0 && (
                <path 
                    d={describeArc(300, 300, fillInnerRadius, outerRadius, startAngle, endAngle)} 
                    fill={effectiveColor}
                    fillOpacity={1}
                    stroke={isSelected ? selectedStroke : "none"}
                    strokeWidth={isSelected ? 2 : 0}
                    className="pointer-events-none transition-[stroke,stroke-width] duration-200 ease-out" 
                    style={{ transitionProperty: 'stroke, stroke-width' }}
                />
            )}

            {/* Label & Indicators */}
            {showText && (
                <g 
                    transform={`rotate(${rotation}, ${textPos.x}, ${textPos.y})`} 
                    className="pointer-events-none select-none"
                >
                    <text 
                        x={0} 
                        y={0} 
                        fill="white" // Always white text for better contrast on dark/tinted bg
                        fontSize="11"
                        fontWeight="500"
                        textAnchor="middle" 
                        alignmentBaseline="middle"
                        style={{ fontFamily: 'sans-serif', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
                        transform={`translate(${textPos.x}, ${textPos.y})`}
                    >
                        {goal.name.length > 12 ? goal.name.substring(0, 10) + '..' : goal.name}
                    </text>

                    {/* Status Dot if Due Date is pressing */}
                    {statusDotColor && (
                         <circle 
                            cx={0}
                            cy={-10}
                            r={2.5}
                            fill={statusDotColor}
                            transform={`translate(${textPos.x}, ${textPos.y})`}
                         />
                    )}
                </g>
            )}
        </g>
    );
};

export default GoalSlice;
