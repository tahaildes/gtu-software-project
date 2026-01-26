import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/flow';

export interface FlowNodeData {
    id?: number;
    nodeId: string;
    label: string;
    positionX: number;
    positionY: number;
    fieldA?: string;
    fieldB?: string;
    fieldC?: string;
    fieldD?: string;
}

export interface FlowEdgeData {
    id?: number;
    edgeId: string;
    sourceId: string;
    targetId: string;
    ruleA?: string;
    ruleB?: string;
    ruleC?: string;
    edgeType?: string;
}

export const flowApi = {
    // Node operations
    getAllNodes: async () => {
        const response = await axios.get(`${API_BASE_URL}/nodes`);
        return response.data.data;
    },

    createNode: async (node: FlowNodeData) => {
        const response = await axios.post(`${API_BASE_URL}/nodes`, node);
        return response.data.data;
    },

    updateNode: async (id: number, node: Partial<FlowNodeData>) => {
        const response = await axios.put(`${API_BASE_URL}/nodes/${id}`, node);
        return response.data.data;
    },

    deleteNode: async (id: number) => {
        await axios.delete(`${API_BASE_URL}/nodes/${id}`);
    },

    // Edge operations
    getAllEdges: async () => {
        const response = await axios.get(`${API_BASE_URL}/edges`);
        return response.data.data;
    },

    createEdge: async (edge: FlowEdgeData) => {
        const response = await axios.post(`${API_BASE_URL}/edges`, edge);
        return response.data.data;
    },

    updateEdge: async (id: number, edge: Partial<FlowEdgeData>) => {
        const response = await axios.put(`${API_BASE_URL}/edges/${id}`, edge);
        return response.data.data;
    },

    deleteEdge: async (id: number) => {
        await axios.delete(`${API_BASE_URL}/edges/${id}`);
    },
};
