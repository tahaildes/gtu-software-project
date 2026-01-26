import React from 'react';
import type { FlowNodeData, FlowEdgeData } from '../../api/flowApi';
import { Save } from 'lucide-react';

interface FlowEditorPanelProps {
    selectedNode: (FlowNodeData & { reactFlowId: string }) | null;
    selectedEdge: (FlowEdgeData & { reactFlowId: string }) | null;
    onNodeUpdate: (data: Partial<FlowNodeData>) => void;
    onEdgeUpdate: (data: Partial<FlowEdgeData>) => void;
}

const FlowEditorPanel: React.FC<FlowEditorPanelProps> = ({
    selectedNode,
    selectedEdge,
    onNodeUpdate,
    onEdgeUpdate,
}) => {
    const [nodeForm, setNodeForm] = React.useState({
        label: '',
        fieldA: '',
        fieldB: '',
        fieldC: '',
        fieldD: '',
    });

    const [edgeForm, setEdgeForm] = React.useState({
        ruleA: '',
        ruleB: '',
        ruleC: '',
    });

    React.useEffect(() => {
        if (selectedNode) {
            setNodeForm({
                label: selectedNode.label || '',
                fieldA: selectedNode.fieldA || '',
                fieldB: selectedNode.fieldB || '',
                fieldC: selectedNode.fieldC || '',
                fieldD: selectedNode.fieldD || '',
            });
        }
    }, [selectedNode]);

    React.useEffect(() => {
        if (selectedEdge) {
            setEdgeForm({
                ruleA: selectedEdge.ruleA || '',
                ruleB: selectedEdge.ruleB || '',
                ruleC: selectedEdge.ruleC || '',
            });
        }
    }, [selectedEdge]);

    const handleNodeSave = () => {
        onNodeUpdate(nodeForm);
    };

    const handleEdgeSave = () => {
        onEdgeUpdate(edgeForm);
    };

    if (!selectedNode && !selectedEdge) {
        return (
            <div className="flow-editor-panel">
                <div style={{ textAlign: 'center', color: '#64748b', padding: '40px 20px' }}>
                    <p>Select a node or edge to edit its properties</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flow-editor-panel">
            {selectedNode && (
                <div className="editor-content">
                    <h3 style={{ marginBottom: '20px', color: '#1e293b', fontSize: '18px', fontWeight: '600' }}>
                        Edit Node
                    </h3>

                    <div className="form-group">
                        <label htmlFor="node-label">Label</label>
                        <input
                            id="node-label"
                            type="text"
                            value={nodeForm.label}
                            onChange={(e) => setNodeForm({ ...nodeForm, label: e.target.value })}
                            placeholder="Node label"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="node-field-a">Field A</label>
                        <textarea
                            id="node-field-a"
                            value={nodeForm.fieldA}
                            onChange={(e) => setNodeForm({ ...nodeForm, fieldA: e.target.value })}
                            placeholder="Enter value for Field A"
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="node-field-b">Field B</label>
                        <textarea
                            id="node-field-b"
                            value={nodeForm.fieldB}
                            onChange={(e) => setNodeForm({ ...nodeForm, fieldB: e.target.value })}
                            placeholder="Enter value for Field B"
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="node-field-c">Field C</label>
                        <textarea
                            id="node-field-c"
                            value={nodeForm.fieldC}
                            onChange={(e) => setNodeForm({ ...nodeForm, fieldC: e.target.value })}
                            placeholder="Enter value for Field C"
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="node-field-d">Field D</label>
                        <textarea
                            id="node-field-d"
                            value={nodeForm.fieldD}
                            onChange={(e) => setNodeForm({ ...nodeForm, fieldD: e.target.value })}
                            placeholder="Enter value for Field D"
                            rows={3}
                        />
                    </div>

                    <button onClick={handleNodeSave} className="save-button">
                        <Save size={18} />
                        <span>Save Changes</span>
                    </button>
                </div>
            )}

            {selectedEdge && (
                <div className="editor-content">
                    <h3 style={{ marginBottom: '20px', color: '#1e293b', fontSize: '18px', fontWeight: '600' }}>
                        Edit Edge
                    </h3>

                    <div className="form-group">
                        <label htmlFor="edge-rule-a">Rule A</label>
                        <textarea
                            id="edge-rule-a"
                            value={edgeForm.ruleA}
                            onChange={(e) => setEdgeForm({ ...edgeForm, ruleA: e.target.value })}
                            placeholder="Enter rule/condition A"
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="edge-rule-b">Rule B</label>
                        <textarea
                            id="edge-rule-b"
                            value={edgeForm.ruleB}
                            onChange={(e) => setEdgeForm({ ...edgeForm, ruleB: e.target.value })}
                            placeholder="Enter rule/condition B"
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="edge-rule-c">Rule C</label>
                        <textarea
                            id="edge-rule-c"
                            value={edgeForm.ruleC}
                            onChange={(e) => setEdgeForm({ ...edgeForm, ruleC: e.target.value })}
                            placeholder="Enter rule/condition C"
                            rows={3}
                        />
                    </div>

                    <button onClick={handleEdgeSave} className="save-button">
                        <Save size={18} />
                        <span>Save Changes</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default FlowEditorPanel;
