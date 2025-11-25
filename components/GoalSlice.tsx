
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

    // Enhanced Status Logic
    const getStatusInfo = () => {
        const now = new Date();
        now.setHours(0,0,0,0);

        // 1. Check Due Date (Urgency priority)
        if (goal.dueDate) {
            const due = new Date(goal.dueDate);
            due.setHours(0,0,0,0);
            
            const diffTime = due.getTime() - now.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays < 0) return { color: "#ef4444", title: `Overdue by ${Math.abs(diffDays)} days` }; // Red
            if (diffDays === 0) return { color: "#f97316", title: "Due Today" }; // Orange
            if (diffDays <= 7) return { color: "#eab308", title: `Due in ${diffDays} days` }; // Yellow
        }
        
        // 2. Check Start Date (Information priority, if no urgent due date)
        if (goal.startDate && !goal.dueDate) {
            const start = new Date(goal.startDate);
            start.setHours(0,0,0,0);
            
            if (start > now) {
                return { color: "#3b82f6", title: `Starts on ${goal.startDate}` }; // Blue (Scheduled)
            } else {
                return { color: "#22c55e", title: `Started on ${goal.startDate}` }; // Green (Active)
            }
        }
        
        return null;
    };

    const status = getStatusInfo();

    return (
        <g 
            onClick={(e) => { e.stopPropagation(); onSelect(goal); }} 
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextMenu(e, goal); }}
            onDoubleClick={(e) => { e.stopPropagation(); onDoubleClick(goal); }}
            className="cursor-pointer group hover:opacity-90 transition-opacity duration-200"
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

                    {/* Status Dot with Tooltip */}
                    {status && (
                         <circle 
                            cx={0}
                            cy={-10}
                            r={3}
                            fill={status.color}
                            stroke="rgba(0,0,0,0.4)"
                            strokeWidth="0.5"
                            transform={`translate(${textPos.x}, ${textPos.y})`}
                         >
                            <title>{status.title}</title>
                         </circle>
                    )}
                </g>
            )}
        </g>
    );
};

export default GoalSlice;
