
export interface ActionItem {
    id: string;
    text: string;
    completed: boolean;
}

export interface Comment {
    id: string;
    text: string;
    timestamp: number;
    author: string;
}

export interface Attachment {
    id: string;
    name: string;
    type: string;
    url?: string;
}

export interface Goal {
    id: string;
    name: string;
    progress: number; // 0-100
    importance: number; // relative weight vs siblings
    notes?: string;
    tags?: string[];
    dueDate?: string; // ISO Date string YYYY-MM-DD
    startDate?: string; // ISO Date string YYYY-MM-DD
    responsible?: string;
    color?: string; // Hex color code
    
    actions?: ActionItem[];
    comments?: Comment[];
    files?: Attachment[];
    
    children: Goal[];
}

export interface RenderItem {
    goal: Goal;
    start: number;
    end: number;
    innerR: number;
    outerR: number;
    effectiveColor: string; // The color to render (inherited or own)
    isDimmed?: boolean; // If true, render with reduced opacity
}

export interface ContextMenuState {
    visible: boolean;
    x: number;
    y: number;
    targetId: string | null;
}
