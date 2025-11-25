
import { Goal } from '../types';

// Find a node by ID
export const findNode = (node: Goal, id: string): Goal | null => {
    if (node.id === id) return node;
    if (node.children) {
        for (const child of node.children) {
            const found = findNode(child, id);
            if (found) return found;
        }
    }
    return null;
};

// Find parent of a node
export const findParent = (root: Goal, childId: string): Goal | null => {
    if (root.children) {
        for (const child of root.children) {
            if (child.id === childId) return root;
            const found = findParent(child, childId);
            if (found) return found;
        }
    }
    return null;
};

// Find path to node (for breadcrumbs)
export const findPath = (node: Goal, id: string, path: Goal[] = []): Goal[] | null => {
    if (node.id === id) return [...path, node];
    if (node.children) {
        for (const child of node.children) {
            const result = findPath(child, id, [...path, node]);
            if (result) return result;
        }
    }
    return null;
};

// Update Node (Immutable)
export const updateNodeInTree = (root: Goal, nodeId: string, updates: Partial<Goal>): Goal => {
    if (root.id === nodeId) {
        return { ...root, ...updates };
    }
    if (root.children) {
        return {
            ...root,
            children: root.children.map(child => updateNodeInTree(child, nodeId, updates))
        };
    }
    return root;
};

// Add Child
export const addChildToNode = (root: Goal, parentId: string): Goal => {
    const newGoal: Goal = { 
        id: Date.now().toString(), 
        name: "New Goal", 
        progress: 0, 
        importance: 20, 
        children: [],
        tags: [],
        dueDate: undefined,
        startDate: undefined,
        responsible: '',
        color: undefined,
        actions: [],
        comments: [],
        files: []
    };

    const recursiveAdd = (node: Goal): Goal => {
        if (node.id === parentId) {
            return { ...node, children: [...(node.children || []), newGoal] };
        }
        if (node.children) {
            return { ...node, children: node.children.map(recursiveAdd) };
        }
        return node;
    };
    return recursiveAdd(root);
};

// Delete Child
export const deleteNodeFromTree = (root: Goal, nodeId: string): Goal => {
    if (root.children) {
        return {
            ...root,
            children: root.children
                .filter(child => child.id !== nodeId)
                .map(child => deleteNodeFromTree(child, nodeId))
        };
    }
    return root;
};
