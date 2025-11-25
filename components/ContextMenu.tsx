
import React from 'react';
import { ContextMenuState } from '../types';
import { Plus, Trash2, Crosshair, X, Palette } from 'lucide-react';

interface ContextMenuProps extends ContextMenuState {
    onClose: () => void;
    onAdd: () => void;
    onDelete: () => void;
    onFocus: () => void;
    onColorChange: (color: string) => void;
    isRoot: boolean;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ 
    x, y, visible, onClose, onAdd, onDelete, onFocus, onColorChange, isRoot 
}) => {
    if (!visible) return null;

    // Adjust position to not overflow screen
    const style: React.CSSProperties = {
        top: Math.min(y, window.innerHeight - 250),
        left: Math.min(x, window.innerWidth - 180)
    };

    const colors = [
        '#38bdf8', // Sky
        '#4ade80', // Green
        '#f472b6', // Pink
        '#fbbf24', // Amber
        '#a78bfa', // Purple
        '#9ca3af', // Gray
    ];

    return (
        <div 
            className="fixed z-50 min-w-[180px] bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden animate-fade-in"
            style={style}
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex flex-col py-1">
                <button 
                    onClick={onAdd} 
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 text-left transition-colors"
                >
                    <Plus size={14} /> Add Subgoal
                </button>
                
                {/* Color Picker Row */}
                <div className="px-4 py-2 flex gap-1.5 items-center">
                    <Palette size={14} className="text-gray-400 mr-1" />
                    {colors.map(c => (
                        <button
                            key={c}
                            className="w-4 h-4 rounded-full border border-gray-600 hover:scale-110 transition-transform"
                            style={{ backgroundColor: c }}
                            onClick={() => onColorChange(c)}
                            title="Set Color"
                        />
                    ))}
                </div>
                
                {!isRoot && (
                    <>
                        <button 
                            onClick={onFocus} 
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 text-left transition-colors"
                        >
                            <Crosshair size={14} /> Focus View
                        </button>
                        <button 
                            onClick={onDelete} 
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700 text-left transition-colors"
                        >
                            <Trash2 size={14} /> Delete Goal
                        </button>
                    </>
                )}
                
                <div className="h-px bg-gray-700 my-1 mx-2"></div>
                
                <button 
                    onClick={onClose} 
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-400 hover:bg-gray-700 text-left transition-colors"
                >
                    <X size={14} /> Cancel
                </button>
            </div>
        </div>
    );
};

export default ContextMenu;
