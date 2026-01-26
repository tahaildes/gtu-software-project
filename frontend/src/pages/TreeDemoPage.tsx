import React, { useCallback, useEffect, useState } from 'react';
import {
    ReactFlow,
    type Node,
    type Edge,
    addEdge,
    type Connection,
    useNodesState,
    useEdgesState,
    Controls,
    Background,
    BackgroundVariant,
    Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './TreeDemo.css';

import CustomNode from '../components/flow/CustomNode';
import FlowEditorPanel from '../components/flow/FlowEditorPanel';
import { flowApi, type FlowNodeData, type FlowEdgeData } from '../api/flowApi';
import { toast } from 'react-toastify';

const nodeTypes = {
    custom: CustomNode,
};

const TreeDemoPage: React.FC = () => {
    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
    const [selectedNode, setSelectedNode] = useState<(FlowNodeData & { reactFlowId: string }) | null>(null);
    const [selectedEdge, setSelectedEdge] = useState<(FlowEdgeData & { reactFlowId: string }) | null>(null);
    const [nodeCounter, setNodeCounter] = useState(1);
    const [backendNodes, setBackendNodes] = useState<FlowNodeData[]>([]);
    const [backendEdges, setBackendEdges] = useState<FlowEdgeData[]>([]);
    const [loading, setLoading] = useState(true);

    // Load data from backend on mount
    useEffect(() => {
        loadFlowData();
    }, []);

    const loadFlowData = async () => {
        try {
            setLoading(true);
            const [nodesData, edgesData] = await Promise.all([
                flowApi.getAllNodes(),
                flowApi.getAllEdges(),
            ]);

            setBackendNodes(nodesData);
            setBackendEdges(edgesData);

            // Convert to React Flow format
            const reactFlowNodes: Node[] = nodesData.map((node: FlowNodeData) => ({
                id: node.nodeId,
                type: 'custom',
                position: { x: node.positionX, y: node.positionY },
                data: {
                    label: node.label,
                    onAddHorizontal: handleAddHorizontal,
                    onAddVertical: handleAddVertical,
                },
            }));

            const reactFlowEdges: Edge[] = edgesData.map((edge: FlowEdgeData) => ({
                id: edge.edgeId,
                source: edge.sourceId,
                target: edge.targetId,
                type: 'smoothstep',
                animated: true,
                style: { stroke: '#3b82f6', strokeWidth: 2 },
            }));

            setNodes(reactFlowNodes);
            setEdges(reactFlowEdges);

            // Set counter based on existing nodes
            if (nodesData.length > 0) {
                const nodeNumbers = nodesData
                    .map((n: FlowNodeData) => {
                        const match = /node-(\d+)/i.exec(n.label);
                        return match ? Number.parseInt(match[1], 10) : 0;
                    })
                    .filter(num => !Number.isNaN(num));
                const maxNum = nodeNumbers.length > 0 ? Math.max(...nodeNumbers) : 0;
                setNodeCounter(maxNum + 1);
            }

            // Create initial node if none exist
            if (nodesData.length === 0) {
                await createInitialNode();
            }
        } catch (error) {
            console.error('Error loading flow data:', error);
            toast.error('Failed to load flow data');
        } finally {
            setLoading(false);
        }
    };

    const createInitialNode = async () => {
        const initialNodeData: FlowNodeData = {
            nodeId: 'node-1',
            label: 'node-1',
            positionX: 250,
            positionY: 100,
            fieldA: '',
            fieldB: '',
            fieldC: '',
            fieldD: '',
        };

        try {
            const createdNode = await flowApi.createNode(initialNodeData);
            setBackendNodes([createdNode]);

            const newNode: Node = {
                id: createdNode.nodeId,
                type: 'custom',
                position: { x: createdNode.positionX, y: createdNode.positionY },
                data: {
                    label: createdNode.label,
                    onAddHorizontal: handleAddHorizontal,
                    onAddVertical: handleAddVertical,
                },
            };

            setNodes([newNode]);
            setNodeCounter(2);
        } catch (error) {
            console.error('Error creating initial node:', error);
            toast.error('Failed to create initial node');
        }
    };

    const handleAddHorizontal = async (sourceNodeId: string) => {
        const sourceNode = nodes.find((n) => n.id === sourceNodeId);
        if (!sourceNode) return;

        const newNodeId = `node-${nodeCounter}`;
        const newNodeData: FlowNodeData = {
            nodeId: newNodeId,
            label: newNodeId,
            positionX: sourceNode.position.x + 250,
            positionY: sourceNode.position.y,
            fieldA: '',
            fieldB: '',
            fieldC: '',
            fieldD: '',
        };

        try {
            const createdNode = await flowApi.createNode(newNodeData);
            setBackendNodes([...backendNodes, createdNode]);

            const newNode: Node = {
                id: createdNode.nodeId,
                type: 'custom',
                position: { x: createdNode.positionX, y: createdNode.positionY },
                data: {
                    label: createdNode.label,
                    onAddHorizontal: handleAddHorizontal,
                    onAddVertical: handleAddVertical,
                },
            };

            setNodes((nds) => [...nds, newNode]);
            setNodeCounter(nodeCounter + 1);

            // Create edge
            const edgeId = `edge-${sourceNodeId}-${newNodeId}`;
            const edgeData: FlowEdgeData = {
                edgeId,
                sourceId: sourceNodeId,
                targetId: newNodeId,
                ruleA: '',
                ruleB: '',
                ruleC: '',
                edgeType: 'horizontal',
            };

            const createdEdge = await flowApi.createEdge(edgeData);
            setBackendEdges([...backendEdges, createdEdge]);

            const newEdge: Edge = {
                id: createdEdge.edgeId,
                source: createdEdge.sourceId,
                target: createdEdge.targetId,
                type: 'smoothstep',
                animated: true,
                style: { stroke: '#3b82f6', strokeWidth: 2 },
            };

            setEdges((eds) => [...eds, newEdge]);
            toast.success('Node created successfully');
        } catch (error) {
            console.error('Error creating horizontal node:', error);
            toast.error('Failed to create node');
        }
    };

    const handleAddVertical = async (sourceNodeId: string) => {
        const sourceNode = nodes.find((n) => n.id === sourceNodeId);
        if (!sourceNode) return;

        const newNodeId = `node-${nodeCounter}`;
        const newNodeData: FlowNodeData = {
            nodeId: newNodeId,
            label: newNodeId,
            positionX: sourceNode.position.x,
            positionY: sourceNode.position.y + 150,
            fieldA: '',
            fieldB: '',
            fieldC: '',
            fieldD: '',
        };

        try {
            const createdNode = await flowApi.createNode(newNodeData);
            setBackendNodes([...backendNodes, createdNode]);

            const newNode: Node = {
                id: createdNode.nodeId,
                type: 'custom',
                position: { x: createdNode.positionX, y: createdNode.positionY },
                data: {
                    label: createdNode.label,
                    onAddHorizontal: handleAddHorizontal,
                    onAddVertical: handleAddVertical,
                },
            };

            setNodes((nds) => [...nds, newNode]);
            setNodeCounter(nodeCounter + 1);

            // Create edge
            const edgeId = `edge-${sourceNodeId}-${newNodeId}`;
            const edgeData: FlowEdgeData = {
                edgeId,
                sourceId: sourceNodeId,
                targetId: newNodeId,
                ruleA: '',
                ruleB: '',
                ruleC: '',
                edgeType: 'vertical',
            };

            const createdEdge = await flowApi.createEdge(edgeData);
            setBackendEdges([...backendEdges, createdEdge]);

            const newEdge: Edge = {
                id: createdEdge.edgeId,
                source: createdEdge.sourceId,
                target: createdEdge.targetId,
                type: 'smoothstep',
                animated: true,
                style: { stroke: '#10b981', strokeWidth: 2 },
            };

            setEdges((eds) => [...eds, newEdge]);
            toast.success('Node created successfully');
        } catch (error) {
            console.error('Error creating vertical node:', error);
            toast.error('Failed to create node');
        }
    };

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges]
    );

    const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
        const backendNode = backendNodes.find((n) => n.nodeId === node.id);
        if (backendNode) {
            setSelectedNode({ ...backendNode, reactFlowId: node.id });
            setSelectedEdge(null);
        }
    }, [backendNodes]);

    const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
        const backendEdge = backendEdges.find((e) => e.edgeId === edge.id);
        if (backendEdge) {
            setSelectedEdge({ ...backendEdge, reactFlowId: edge.id });
            setSelectedNode(null);
        }
    }, [backendEdges]);

    const onPaneClick = useCallback(() => {
        setSelectedNode(null);
        setSelectedEdge(null);
    }, []);

    const handleNodeUpdate = async (data: Partial<FlowNodeData>) => {
        if (!selectedNode?.id) return;

        try {
            const updatedNode = await flowApi.updateNode(selectedNode.id, {
                ...selectedNode,
                ...data,
            });

            setBackendNodes(backendNodes.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
            setSelectedNode({ ...updatedNode, reactFlowId: selectedNode.reactFlowId });

            // Update React Flow label
            setNodes((nds) =>
                nds.map((n) =>
                    n.id === selectedNode.reactFlowId
                        ? { ...n, data: { ...n.data, label: data.label || (n.data as any).label } }
                        : n
                )
            );

            toast.success('Node updated successfully');
        } catch (error) {
            console.error('Error updating node:', error);
            toast.error('Failed to update node');
        }
    };

    const handleEdgeUpdate = async (data: Partial<FlowEdgeData>) => {
        if (!selectedEdge?.id) return;

        try {
            const updatedEdge = await flowApi.updateEdge(selectedEdge.id, {
                ...selectedEdge,
                ...data,
            });

            setBackendEdges(backendEdges.map((e) => (e.id === selectedEdge.id ? updatedEdge : e)));
            setSelectedEdge({ ...updatedEdge, reactFlowId: selectedEdge.reactFlowId });

            toast.success('Edge updated successfully');
        } catch (error) {
            console.error('Error updating edge:', error);
            toast.error('Failed to update edge');
        }
    };

    // Update node positions on drag end
    const onNodeDragStop = useCallback(
        async (_event: React.MouseEvent, node: Node) => {
            const backendNode = backendNodes.find((n) => n.nodeId === node.id);
            if (backendNode?.id) {
                try {
                    await flowApi.updateNode(backendNode.id, {
                        positionX: node.position.x,
                        positionY: node.position.y,
                    });
                } catch (error) {
                    console.error('Error updating node position:', error);
                }
            }
        },
        [backendNodes]
    );

    if (loading) {
        return (
            <div className="tree-demo-page">
                <div className="tree-demo-header">
                    <h1>Tree Demo</h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 60px)' }}>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="tree-demo-page">
            {/* Header */}
            <div className="tree-demo-header">
                <h1>Tree Demo</h1>
            </div>

            {/* Main content */}
            <div className="tree-demo-content">
                {/* React Flow Canvas */}
                <div className="flow-canvas">
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onNodeClick={onNodeClick}
                        onEdgeClick={onEdgeClick}
                        onPaneClick={onPaneClick}
                        onNodeDragStop={onNodeDragStop}
                        nodeTypes={nodeTypes}
                        fitView
                        attributionPosition="bottom-left"
                    >
                        <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
                        <Controls />
                        <Panel position="top-right" style={{ margin: 10 }}>
                            <div style={{
                                background: 'white',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                fontSize: '14px',
                                color: '#64748b'
                            }}>
                                <strong>Nodes:</strong> {nodes.length} | <strong>Edges:</strong> {edges.length}
                            </div>
                        </Panel>
                    </ReactFlow>
                </div>

                {/* Right Panel */}
                <FlowEditorPanel
                    selectedNode={selectedNode}
                    selectedEdge={selectedEdge}
                    onNodeUpdate={handleNodeUpdate}
                    onEdgeUpdate={handleEdgeUpdate}
                />
            </div>
        </div>
    );
};

export default TreeDemoPage;
