import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Plus } from 'lucide-react';

const CustomNode = ({ data, id, selected }: any) => {
    return (
        <div
            className={`custom-node ${selected ? 'selected' : ''}`}
            style={{
                padding: '16px 24px',
                border: '2px solid #3b82f6',
                borderRadius: '8px',
                background: 'white',
                minWidth: '120px',
                boxShadow: selected
                    ? '0 4px 12px rgba(59, 130, 246, 0.5)'
                    : '0 2px 8px rgba(0, 0, 0, 0.1)',
                position: 'relative',
                transition: 'all 0.2s ease',
            }}
        >
            {/* Main content */}
            <div
                style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#1e293b',
                    textAlign: 'center',
                }}
            >
                {data.label}
            </div>

            {/* Right Add Button */}
            <button
                className="add-button add-button-right"
                onClick={(e) => {
                    e.stopPropagation();
                    data.onAddHorizontal?.(id);
                }}
                style={{
                    position: 'absolute',
                    right: '-16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '2px solid #3b82f6',
                    background: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    zIndex: 10,
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#3b82f6';
                    e.currentTarget.style.color = 'white';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'white';
                    e.currentTarget.style.color = '#3b82f6';
                }}
            >
                <Plus size={18} />
            </button>

            {/* Bottom Add Button */}
            <button
                className="add-button add-button-bottom"
                onClick={(e) => {
                    e.stopPropagation();
                    data.onAddVertical?.(id);
                }}
                style={{
                    position: 'absolute',
                    bottom: '-16px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '2px solid #3b82f6',
                    background: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    zIndex: 10,
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#3b82f6';
                    e.currentTarget.style.color = 'white';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'white';
                    e.currentTarget.style.color = '#3b82f6';
                }}
            >
                <Plus size={18} />
            </button>

            {/* Handles for connections */}
            <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
            <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
            <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
            <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
        </div>
    );
};

export default CustomNode;
