
import React, { useState, useEffect, useRef } from 'react';
import { Goal, ActionItem, Comment, Attachment } from '../types';
import { 
    User, Calendar, Tag, Palette, 
    AlignLeft, MessageSquare, Paperclip, Plus, 
    Circle, CheckSquare, Trash2, Send, File, Square
} from 'lucide-react';

interface SidebarProps {
    goal: Goal | null;
    isRoot: boolean;
    onUpdate: (field: keyof Goal, value: any) => void;
    onAddSubgoal: () => void;
    onDeleteGoal: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ goal, isRoot, onUpdate, onAddSubgoal, onDeleteGoal }) => {
    const [activeTab, setActiveTab] = useState<'notes' | 'comments' | 'files'>('notes');
    const [newAction, setNewAction] = useState('');
    const [newComment, setNewComment] = useState('');
    
    // Resizing State
    const [width, setWidth] = useState(400);
    const [isResizing, setIsResizing] = useState(false);
    const sidebarRef = useRef<HTMLDivElement>(null);

    // --- Resizing Logic ---
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing) return;
            
            // Calculate new width based on mouse position from right edge
            // Logic: Total Window Width - Current Mouse X Position = Width of right sidebar
            const rawWidth = window.innerWidth - e.clientX;
            
            // Clamp width between 300px and 800px
            const newWidth = Math.max(300, Math.min(rawWidth, 800));
            
            setWidth(newWidth);
        };

        const handleMouseUp = () => {
            setIsResizing(false);
            document.body.style.cursor = 'default';
            document.body.style.userSelect = 'auto'; // Re-enable selection
        };

        if (isResizing) {
            document.body.style.cursor = 'ew-resize';
            document.body.style.userSelect = 'none'; // Disable selection while dragging
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing]);

    if (!goal) {
        return (
            <div 
                className="bg-[#1e222b] border-l border-gray-800 p-6 flex flex-col items-center justify-center text-gray-500 h-full relative"
                style={{ width: width }}
            >
                {/* Resize Handle */}
                <div 
                    className={`absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-blue-500/20 transition-colors z-50 flex items-center justify-center group ${isResizing ? 'bg-blue-500/20' : ''}`}
                    onMouseDown={(e) => { e.preventDefault(); setIsResizing(true); }}
                    title="Drag to resize"
                >
                     <div className={`h-12 w-1 bg-gray-600 rounded-full transition-all duration-300 ${isResizing ? 'bg-blue-400 opacity-100 scale-y-110' : 'group-hover:bg-blue-400 opacity-30 group-hover:opacity-100'}`} />
                </div>
                <p>Select a goal to edit details</p>
            </div>
        );
    }

    const headerColor = goal.color || '#38bdf8'; 
    const darkBg = '#1e222b'; 
    const inputBg = 'bg-transparent';
    const labelColor = 'text-slate-400';

    // --- Actions Handlers ---
    const handleAddAction = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAction.trim()) return;
        const action: ActionItem = { id: Date.now().toString(), text: newAction, completed: false };
        onUpdate('actions', [...(goal.actions || []), action]);
        setNewAction('');
    };

    const toggleAction = (id: string) => {
        const updated = (goal.actions || []).map(a => a.id === id ? { ...a, completed: !a.completed } : a);
        onUpdate('actions', updated);
    };

    const deleteAction = (id: string) => {
        const updated = (goal.actions || []).filter(a => a.id !== id);
        onUpdate('actions', updated);
    };

    // --- Comments Handlers ---
    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        const comment: Comment = {
            id: Date.now().toString(),
            text: newComment,
            timestamp: Date.now(),
            author: 'You'
        };
        onUpdate('comments', [...(goal.comments || []), comment]);
        setNewComment('');
    };

    // --- Files Handler (Mock) ---
    const handleAddFile = () => {
        const fileName = prompt("Enter file name (simulated upload):");
        if (fileName) {
            const file: Attachment = {
                id: Date.now().toString(),
                name: fileName,
                type: 'document'
            };
            onUpdate('files', [...(goal.files || []), file]);
        }
    };

    return (
        <div 
            ref={sidebarRef}
            className="flex flex-col h-full shadow-2xl relative transition-none border-l border-gray-800" 
            style={{ width: width, backgroundColor: darkBg }}
        >
            {/* RESIZE HANDLE */}
            <div 
                className={`absolute -left-1 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-blue-500/10 transition-colors z-50 flex items-center justify-center group ${isResizing ? 'bg-blue-500/10' : ''}`}
                onMouseDown={(e) => { e.preventDefault(); setIsResizing(true); }}
                title="Drag to resize"
            >
                <div className={`h-12 w-1 bg-gray-500 rounded-full transition-all duration-300 ${isResizing ? 'bg-blue-400 opacity-100 scale-y-110' : 'group-hover:bg-blue-400 opacity-40 group-hover:opacity-100'}`} />
            </div>

            {/* 1. HEADER */}
            <div 
                className="h-24 px-6 flex items-center gap-4 transition-colors duration-300 relative flex-shrink-0"
                style={{ backgroundColor: headerColor }}
            >
                <div className="w-10 h-10 rounded-full border-2 border-black/10 flex items-center justify-center bg-white/10 text-slate-900 flex-shrink-0">
                    <Circle size={24} strokeWidth={1.5} />
                </div>
                
                <input 
                    type="text" 
                    value={goal.name}
                    onChange={(e) => onUpdate('name', e.target.value)}
                    className="bg-transparent border-none text-slate-900 text-xl font-bold w-full focus:outline-none placeholder-slate-700/50 truncate"
                    placeholder="Goal Name"
                />
            </div>

            {/* 2. PROPERTIES PANEL */}
            <div className="px-6 py-6 space-y-6 border-b border-gray-800 flex-shrink-0 bg-[#1e222b]">
                
                {/* Importance Slider */}
                <div className="space-y-1">
                    <div className="flex justify-between items-center mb-1">
                        <label className={`${labelColor} text-sm`}>Importance</label>
                        <span className="text-white font-medium text-sm">{goal.importance}%</span>
                    </div>
                    <input 
                        type="range" min="1" max="100" 
                        value={goal.importance}
                        onChange={(e) => onUpdate('importance', parseInt(e.target.value))}
                        disabled={isRoot}
                        className="w-full h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer accent-slate-300 hover:accent-white transition-all"
                    />
                </div>

                {/* Progress Slider */}
                <div className="space-y-1">
                    <div className="flex justify-between items-center mb-1">
                        <label className={`${labelColor} text-sm`}>Progress</label>
                        <span className="text-white font-medium text-sm">{goal.progress}%</span>
                    </div>
                    <input 
                        type="range" min="0" max="100" 
                        value={goal.progress}
                        onChange={(e) => onUpdate('progress', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400 transition-all"
                    />
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-[100px_1fr] gap-y-4 gap-x-2 items-center text-sm">
                    
                    {/* Responsible */}
                    <label className={`${labelColor} text-right pr-2`}>Responsible</label>
                    <div className="flex items-center gap-2 group cursor-pointer">
                        <User size={16} className="text-slate-500 group-hover:text-slate-300 flex-shrink-0" />
                        <input 
                            type="text"
                            value={goal.responsible || ''}
                            onChange={(e) => onUpdate('responsible', e.target.value)}
                            placeholder="Add person"
                            className={`${inputBg} text-slate-300 placeholder-slate-600 focus:outline-none w-full truncate`}
                        />
                    </div>

                    {/* Dates */}
                    <label className={`${labelColor} text-right pr-2`}>Start date</label>
                    <div className="flex items-center gap-2 group">
                        <Calendar size={16} className="text-slate-500 group-hover:text-slate-300 flex-shrink-0" />
                         <input 
                            type="date"
                            value={goal.startDate || ''}
                            onChange={(e) => onUpdate('startDate', e.target.value)}
                            className={`${inputBg} text-slate-300 text-xs focus:outline-none [color-scheme:dark] w-full`}
                        />
                    </div>

                    <label className={`${labelColor} text-right pr-2`}>Due</label>
                    <div className="flex items-center gap-2 group">
                        <Calendar size={16} className="text-slate-500 group-hover:text-slate-300 flex-shrink-0" />
                        <input 
                            type="date"
                            value={goal.dueDate || ''}
                            onChange={(e) => onUpdate('dueDate', e.target.value)}
                            className={`${inputBg} text-slate-300 text-xs focus:outline-none [color-scheme:dark] w-full`}
                        />
                    </div>

                    {/* Tags */}
                    <label className={`${labelColor} text-right pr-2`}>Tags</label>
                    <div className="flex flex-wrap gap-2 items-center">
                        <Tag size={16} className="text-slate-500 flex-shrink-0" />
                        {(goal.tags || []).length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                                {goal.tags!.map((tag, i) => (
                                    <span key={i} className="bg-slate-700 text-slate-200 text-xs px-2 py-0.5 rounded flex items-center gap-1">
                                        {tag}
                                        <button onClick={() => {
                                            const newTags = goal.tags!.filter((_, idx) => idx !== i);
                                            onUpdate('tags', newTags);
                                        }} className="hover:text-white">&times;</button>
                                    </span>
                                ))}
                                <button onClick={() => {
                                    const t = prompt("Tag:");
                                    if(t) onUpdate('tags', [...(goal.tags||[]), t]);
                                }} className="text-xs text-slate-500 hover:text-slate-300 px-1">+</button>
                            </div>
                        ) : (
                            <button 
                                onClick={() => {
                                    const t = prompt("Tag:");
                                    if(t) onUpdate('tags', [t]);
                                }}
                                className="text-slate-600 hover:text-slate-400"
                            >
                                Add tag
                            </button>
                        )}
                    </div>

                    {/* Color */}
                    <label className={`${labelColor} text-right pr-2`}>Color</label>
                    <div className="flex items-center gap-2 group cursor-pointer relative">
                        <Palette size={16} className="text-slate-500 group-hover:text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2">
                             <div 
                                className="w-4 h-4 rounded-full border border-gray-600 shadow-sm" 
                                style={{ backgroundColor: goal.color || 'transparent' }} 
                             />
                             <span className="text-slate-600 text-sm group-hover:text-slate-400">
                                {goal.color ? 'Change' : 'Add Color'}
                             </span>
                        </div>
                        <input 
                            type="color"
                            value={goal.color || '#38bdf8'}
                            onChange={(e) => onUpdate('color', e.target.value)}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                    </div>
                </div>
            </div>

            {/* 3. TABS */}
            <div className="flex items-center border-b border-gray-800 bg-[#161920] flex-shrink-0">
                <button 
                    onClick={() => setActiveTab('notes')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'notes' ? `text-[${headerColor}]` : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                    style={{ borderColor: activeTab === 'notes' ? headerColor : 'transparent', color: activeTab === 'notes' ? headerColor : undefined }}
                >
                    <AlignLeft size={16} /> Notes & Actions
                </button>
                <button 
                    onClick={() => setActiveTab('comments')}
                    className={`p-3 border-b-2 transition-colors ${activeTab === 'comments' ? 'text-white border-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                >
                    <MessageSquare size={16} />
                </button>
                <button 
                    onClick={() => setActiveTab('files')}
                    className={`p-3 border-b-2 transition-colors ${activeTab === 'files' ? 'text-white border-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                >
                    <Paperclip size={16} />
                </button>
            </div>

            {/* 4. CONTENT AREA */}
            <div className="flex-1 bg-[#1e222b] p-0 flex flex-col relative overflow-hidden">
                
                {/* TAB: NOTES & ACTIONS */}
                {activeTab === 'notes' && (
                    <div className="flex flex-col h-full">
                        {/* Notes Section */}
                        <div className="p-4 flex-shrink-0 min-h-[140px] border-b border-gray-800/50">
                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Description</label>
                            <textarea 
                                value={goal.notes || ''}
                                onChange={(e) => onUpdate('notes', e.target.value)}
                                placeholder="Add notes describing this goal..."
                                className="w-full h-[100px] bg-transparent border-none resize-none text-slate-300 placeholder-slate-600 focus:outline-none text-sm leading-relaxed"
                            />
                        </div>
                        
                        {/* Actions Checklist */}
                        <div className="flex-1 flex flex-col p-4 bg-[#161920]/30">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <CheckSquare size={14} /> Action Plan
                            </h3>
                            
                            <div className="space-y-1 mb-4 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                                {(goal.actions || []).length === 0 && (
                                    <div className="text-slate-600 text-sm italic pl-6">No actions yet. Add one below.</div>
                                )}
                                {(goal.actions || []).map(action => (
                                    <div key={action.id} className="flex items-start gap-3 group p-2 hover:bg-gray-800/50 rounded transition-colors">
                                        <button 
                                            onClick={() => toggleAction(action.id)}
                                            className={`mt-0.5 transition-colors ${action.completed ? 'text-green-500 hover:text-green-400' : 'text-slate-500 hover:text-slate-300'}`}
                                        >
                                            {action.completed ? <CheckSquare size={18} /> : <Square size={18} />}
                                        </button>
                                        <div className={`text-sm flex-1 break-words pt-0.5 leading-snug ${action.completed ? 'line-through text-slate-600' : 'text-slate-200'}`}>
                                            {action.text}
                                        </div>
                                        <button 
                                            onClick={() => deleteAction(action.id)}
                                            className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-opacity p-1"
                                            title="Delete Action"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleAddAction} className="flex gap-2 mt-auto bg-gray-900/40 p-1.5 rounded-lg border border-gray-700/50 focus-within:border-blue-500/50 transition-colors">
                                <button type="submit" className="text-slate-500 hover:text-blue-400 p-1.5 transition-colors">
                                    <Plus size={18} />
                                </button>
                                <input 
                                    type="text" 
                                    value={newAction}
                                    onChange={(e) => setNewAction(e.target.value)}
                                    placeholder="Add new action item..."
                                    className="flex-1 bg-transparent border-none text-sm text-slate-200 focus:outline-none placeholder-slate-600"
                                />
                            </form>
                        </div>
                    </div>
                )}

                {/* TAB: COMMENTS */}
                {activeTab === 'comments' && (
                    <div className="flex flex-col h-full p-4">
                        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 custom-scrollbar">
                            {(goal.comments || []).length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-slate-600">
                                    <MessageSquare size={32} className="mb-2 opacity-20" />
                                    <p className="text-sm">No comments yet.</p>
                                </div>
                            )}
                            {(goal.comments || []).map(comment => (
                                <div key={comment.id} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/30">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <span className="text-xs font-bold text-blue-400">{comment.author}</span>
                                        <span className="text-[10px] text-slate-600">{new Date(comment.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                    <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{comment.text}</p>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleAddComment} className="flex gap-2 border-t border-gray-800 pt-3">
                            <input 
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Write a comment..."
                                className="flex-1 bg-gray-900/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-slate-500"
                            />
                            <button type="submit" className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors">
                                <Send size={16} />
                            </button>
                        </form>
                    </div>
                )}

                {/* TAB: FILES */}
                {activeTab === 'files' && (
                    <div className="flex flex-col h-full p-4">
                         <div className="flex-1 overflow-y-auto space-y-2 mb-4 custom-scrollbar">
                            {(goal.files || []).length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-slate-600">
                                    <File size={32} className="mb-2 opacity-20" />
                                    <p className="text-sm">No files attached.</p>
                                </div>
                            )}
                            {(goal.files || []).map(file => (
                                <div key={file.id} className="flex items-center gap-3 p-3 bg-gray-800/30 border border-gray-700/50 rounded-lg hover:bg-gray-800/60 transition-colors cursor-pointer group">
                                    <div className="w-10 h-10 rounded bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">
                                        <File size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm text-slate-300 truncate font-medium">{file.name}</div>
                                        <div className="text-xs text-slate-600 capitalize mt-0.5">{file.type}</div>
                                    </div>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const updated = (goal.files || []).filter(f => f.id !== file.id);
                                            onUpdate('files', updated);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 p-2 transition-opacity"
                                        title="Remove File"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                         </div>
                         <button 
                            onClick={handleAddFile}
                            className="w-full py-3 border border-dashed border-gray-600 rounded-lg text-slate-500 hover:text-slate-300 hover:border-slate-400 hover:bg-gray-800/50 transition-all flex items-center justify-center gap-2 text-sm font-medium"
                         >
                             <Plus size={16} /> Attach File
                         </button>
                    </div>
                )}
            </div>
            
            {/* 5. FOOTER (Delete) */}
            {!isRoot && (
                 <div className="border-t border-gray-800 p-2 flex justify-center bg-[#161920] flex-shrink-0">
                    <button 
                        onClick={onDeleteGoal} 
                        className="text-xs text-red-900 hover:text-red-500 transition-colors py-1.5 px-4 rounded hover:bg-red-900/10"
                    >
                        Delete Goal
                    </button>
                 </div>
            )}
        </div>
    );
};

export default Sidebar;
