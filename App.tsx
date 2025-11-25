
import React, { useState, useMemo } from 'react';
import { Goal, RenderItem, ContextMenuState } from './types';
import { findNode, findPath, updateNodeInTree, addChildToNode, deleteNodeFromTree, findParent } from './utils/treeHelpers';
import GoalSlice from './components/GoalSlice';
import CenterGoal from './components/CenterGoal';
import ContextMenu from './components/ContextMenu';
import Sidebar from './components/Sidebar';
import { ChevronRight, Home, CornerDownRight, ArrowRightFromLine, Filter, CalendarClock } from 'lucide-react';

// Get today's date formatted
const today = new Date().toISOString().split('T')[0];
const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

// Initial Data
const initialData: Goal = {
    id: 'root',
    name: "Life Vision",
    progress: 0,
    importance: 100,
    notes: "The overarching mission for the next 5 years.",
    tags: ["Strategic"],
    dueDate: nextMonth,
    color: '#38bdf8', // Sky blue
    actions: [
        { id: 'a1', text: 'Review annual goals', completed: false },
        { id: 'a2', text: 'Create vision board', completed: true }
    ],
    comments: [],
    files: [],
    children: [
        { id: '1', name: "Health", progress: 60, importance: 40, tags: ["Personal"], dueDate: nextWeek, color: '#4ade80', children: [
             { id: '1-1', name: "Marathon", progress: 75, importance: 60, tags: ["Fitness"], dueDate: today, children: [] },
             { id: '1-2', name: "Meditation", progress: 30, importance: 40, tags: ["Mind"], children: [] }
        ]},
        { id: '2', name: "Career", progress: 25, importance: 60, tags: ["Work"], color: '#f472b6', children: [
            { id: '2-1', name: "Promotion", progress: 10, importance: 50, children: [] },
            { id: '2-2', name: "Skills", progress: 80, importance: 50, children: [
                { id: '2-2-1', name: "React", progress: 90, importance: 50, children: [] },
                { id: '2-2-2', name: "TypeScript", progress: 60, importance: 50, dueDate: nextWeek, children: [] }
            ]}
        ]},
        { id: '3', name: "Finance", progress: 45, importance: 30, tags: ["Money"], color: '#fbbf24', children: [] }
    ]
};

type FilterType = 'all' | 'overdue' | 'week' | 'month';

const App: React.FC = () => {
    // --- STATE ---
    const [data, setData] = useState<Goal>(initialData);
    const [focusedId, setFocusedId] = useState<string>('root'); 
    const [selectedId, setSelectedId] = useState<string>('root'); 
    const [contextMenu, setContextMenu] = useState<ContextMenuState>({ visible: false, x: 0, y: 0, targetId: null });
    const [filter, setFilter] = useState<FilterType>('all');

    // --- MEMOIZED HELPERS ---
    const focusedGoal = useMemo(() => findNode(data, focusedId), [data, focusedId]);
    const selectedGoal = useMemo(() => findNode(data, selectedId), [data, selectedId]);
    const breadcrumbs = useMemo(() => findPath(data, focusedId) || [], [data, focusedId]);

    // --- FILTER LOGIC ---
    const checkFilter = (goal: Goal, type: FilterType): boolean => {
        if (type === 'all') return true;
        if (!goal.dueDate) return false;

        const due = new Date(goal.dueDate);
        const now = new Date();
        now.setHours(0,0,0,0);
        due.setHours(0,0,0,0);

        if (type === 'overdue') return due < now;
        
        if (type === 'week') {
            const endOfWeek = new Date(now);
            endOfWeek.setDate(now.getDate() + 7);
            return due >= now && due <= endOfWeek;
        }

        if (type === 'month') {
            const endOfMonth = new Date(now);
            endOfMonth.setDate(now.getDate() + 30);
            return due >= now && due <= endOfMonth;
        }

        return false;
    };

    // --- CHART CALCULATION ---
    const renderItems: RenderItem[] = useMemo(() => {
        const items: RenderItem[] = [];
        if (!focusedGoal) return items;

        // Config
        const CENTER_R = 70;
        const LEVEL_DEPTH = 65;
        // Default color fallback
        const DEFAULT_COLOR = "#9ca3af";

        const startColor = focusedGoal.color || DEFAULT_COLOR;

        const processLevel = (node: Goal, startAngle: number, endAngle: number, depth: number, parentColor: string) => {
            if (depth > 3) return; // Limit visual depth

            const myEffectiveColor = node.color || parentColor;

            // Calculate Total Importance
            const totalImp = node.children.reduce((acc, c) => acc + c.importance, 0);
            const safeTotal = totalImp === 0 ? node.children.length : totalImp;

            let currentAngle = startAngle;

            node.children.forEach(child => {
                const weight = totalImp === 0 ? 1 : child.importance;
                const span = (endAngle - startAngle) * (weight / safeTotal);
                const end = currentAngle + span;

                const childEffectiveColor = child.color || myEffectiveColor;

                // Filter check
                const isMatching = checkFilter(child, filter);

                items.push({
                    goal: child,
                    start: currentAngle,
                    end: end,
                    innerR: CENTER_R + (depth * LEVEL_DEPTH),
                    outerR: CENTER_R + ((depth + 1) * LEVEL_DEPTH),
                    effectiveColor: childEffectiveColor,
                    isDimmed: filter !== 'all' && !isMatching
                });

                if (child.children.length > 0) {
                    processLevel(child, currentAngle, end, depth + 1, childEffectiveColor);
                }
                currentAngle = end;
            });
        };

        if (focusedGoal.children) {
            processLevel(focusedGoal, 0, 360, 0, startColor);
        }
        return items;
    }, [focusedGoal, filter]);

    // --- HANDLERS ---

    const handleUpdate = (field: keyof Goal, value: any) => {
        setData(prev => updateNodeInTree(prev, selectedId, { [field]: value }));
    };

    const handleAddSubgoal = () => {
        const target = selectedId; 
        if (!target) return;
        
        setData(prev => addChildToNode(prev, target));
        setContextMenu(prev => ({ ...prev, visible: false }));
    };

    const handleAddSibling = () => {
        if (!selectedId || selectedId === 'root') return;
        
        const parent = findParent(data, selectedId);
        if (parent) {
            setData(prev => addChildToNode(prev, parent.id));
        }
    };

    const handleDeleteGoal = () => {
        const target = contextMenu.targetId || selectedId;
        if (!target || target === 'root') return;
        
        if (target === focusedId) {
            const path = findPath(data, focusedId);
            if (path && path.length > 1) {
                setFocusedId(path[path.length - 2].id);
            } else {
                setFocusedId('root');
            }
        }

        setData(prev => deleteNodeFromTree(prev, target));
        setContextMenu(prev => ({ ...prev, visible: false }));
        setSelectedId('root');
    };

    const handleContextMenu = (e: React.MouseEvent, goal: Goal) => {
        e.preventDefault();
        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            targetId: goal.id
        });
        setSelectedId(goal.id);
    };

    const handleContextMenuColorChange = (color: string) => {
        if (contextMenu.targetId) {
            setData(prev => updateNodeInTree(prev, contextMenu.targetId!, { color }));
            setContextMenu(prev => ({ ...prev, visible: false }));
        }
    };

    const handleBackgroundClick = () => {
        setContextMenu(prev => ({ ...prev, visible: false }));
    };

    const handleNavigateUp = () => {
        if (breadcrumbs.length > 1) {
            setFocusedId(breadcrumbs[breadcrumbs.length - 2].id);
        }
    };

    // --- RENDER ---
    const canAddSibling = selectedId !== 'root';

    return (
        <div className="flex h-screen overflow-hidden bg-gray-900 text-gray-100 font-sans selection:bg-blue-500/30">
            
            {/* MAIN AREA */}
            <div className="flex-1 flex flex-col relative" onClick={handleBackgroundClick}>
                
                {/* Header: Breadcrumbs & Filters */}
                <div className="h-16 px-6 flex items-center justify-between border-b border-gray-800 z-10 bg-gray-900/95 backdrop-blur">
                    {/* Breadcrumbs */}
                    <div className="flex items-center gap-1 text-sm text-gray-400">
                        <button 
                            onClick={() => setFocusedId('root')}
                            className={`p-1 rounded hover:bg-gray-800 hover:text-white transition-colors ${focusedId === 'root' ? 'text-white font-bold' : ''}`}
                        >
                            <Home size={16} />
                        </button>
                        {breadcrumbs.length > 1 && breadcrumbs.slice(1).map((node) => (
                            <React.Fragment key={node.id}>
                                <ChevronRight size={14} className="text-gray-600" />
                                <button 
                                    onClick={() => setFocusedId(node.id)}
                                    className={`hover:text-white hover:underline underline-offset-4 transition-all ${node.id === focusedId ? 'text-white font-bold' : ''}`}
                                >
                                    {node.name}
                                </button>
                            </React.Fragment>
                        ))}
                    </div>

                    {/* Filter Controls */}
                    <div className="flex items-center gap-2 bg-gray-800/80 p-1 rounded-lg border border-gray-700/50">
                        <div className="flex items-center text-gray-500 px-2 gap-1 border-r border-gray-700 mr-1">
                            <CalendarClock size={14} />
                            <span className="text-xs uppercase font-bold tracking-wider">Due</span>
                        </div>
                        {[
                            { id: 'all', label: 'All' },
                            { id: 'overdue', label: 'Overdue' },
                            { id: 'week', label: 'This Week' },
                            { id: 'month', label: 'This Month' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setFilter(f.id as FilterType)}
                                className={`px-3 py-1 text-xs rounded-md transition-all font-medium ${
                                    filter === f.id 
                                        ? 'bg-blue-600 text-white shadow-md' 
                                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chart Area */}
                <div className="flex-1 flex items-center justify-center relative overflow-hidden bg-radial-gradient">
                     {/* Floating Controls */}
                     <div className="absolute top-6 right-6 flex flex-col gap-2 z-20">
                        <div className="bg-gray-800/80 backdrop-blur border border-gray-700 p-1.5 rounded-lg shadow-xl flex flex-col gap-1">
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleAddSibling(); }}
                                disabled={!canAddSibling}
                                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${!canAddSibling ? 'opacity-40 cursor-not-allowed text-gray-500' : 'hover:bg-gray-700 text-gray-200'}`}
                                title="Add Sibling (Side)"
                            >
                                <ArrowRightFromLine size={16} />
                                <span className="font-medium">Add Sibling</span>
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleAddSubgoal(); }}
                                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-gray-700 text-gray-200 transition-colors"
                                title="Add Subgoal (Next Layer)"
                            >
                                <CornerDownRight size={16} />
                                <span className="font-medium">Add Subgoal</span>
                            </button>
                        </div>
                     </div>

                     {/* SVG Chart */}
                    <div className="relative w-[600px] h-[600px] animate-fade-in-scale">
                        <svg 
                            id="main-chart-svg"
                            width="100%" 
                            height="100%" 
                            viewBox="0 0 600 600" 
                            className="drop-shadow-2xl"
                        >
                            <defs>
                                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur stdDeviation="5" result="blur" />
                                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                </filter>
                            </defs>
                            {renderItems.map((item) => (
                                <GoalSlice 
                                    key={item.goal.id}
                                    goal={item.goal}
                                    startAngle={item.start}
                                    endAngle={item.end}
                                    innerRadius={item.innerR}
                                    outerRadius={item.outerR}
                                    effectiveColor={item.effectiveColor}
                                    isSelected={selectedId === item.goal.id}
                                    isDimmed={item.isDimmed}
                                    onSelect={(g) => setSelectedId(g.id)}
                                    onContextMenu={handleContextMenu}
                                    onDoubleClick={(g) => setFocusedId(g.id)}
                                />
                            ))}
                            {focusedGoal && (
                                <CenterGoal 
                                    goal={focusedGoal} 
                                    onSelect={(g) => setSelectedId(g.id)} 
                                    onContextMenu={handleContextMenu}
                                    onDoubleClick={handleNavigateUp}
                                />
                            )}
                        </svg>
                    </div>

                    <div className="absolute bottom-6 left-6 text-gray-500 text-xs pointer-events-none">
                        <p className="mb-1"><strong className="text-gray-400">Left Click</strong> to select</p>
                        <p className="mb-1"><strong className="text-gray-400">Right Click</strong> to edit/add</p>
                        <p className="mb-1"><strong className="text-gray-400">Double Click</strong> to focus/drill-down</p>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <Sidebar 
                goal={selectedGoal} 
                isRoot={selectedId === 'root'}
                onUpdate={handleUpdate}
                onAddSubgoal={handleAddSubgoal}
                onDeleteGoal={handleDeleteGoal}
            />

            {/* CONTEXT MENU OVERLAY */}
            <ContextMenu 
                {...contextMenu} 
                onClose={() => setContextMenu(prev => ({ ...prev, visible: false }))}
                onAdd={handleAddSubgoal}
                onDelete={handleDeleteGoal}
                onFocus={() => {
                    if (contextMenu.targetId) setFocusedId(contextMenu.targetId);
                    setContextMenu(prev => ({ ...prev, visible: false }));
                }}
                onColorChange={handleContextMenuColorChange}
                isRoot={contextMenu.targetId === 'root'}
            />
        </div>
    );
};

export default App;
