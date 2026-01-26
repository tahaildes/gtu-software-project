-- ============================================
-- CREATE FLOW NODES TABLE
-- ============================================
CREATE TABLE t_flow_nodes (
    id BIGSERIAL PRIMARY KEY,
    node_id VARCHAR(100) NOT NULL UNIQUE,
    label VARCHAR(100) NOT NULL,
    position_x DOUBLE PRECISION,
    position_y DOUBLE PRECISION,
    field_a TEXT,
    field_b TEXT,
    field_c TEXT,
    field_d TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CREATE FLOW EDGES TABLE
-- ============================================
CREATE TABLE t_flow_edges (
    id BIGSERIAL PRIMARY KEY,
    edge_id VARCHAR(100) NOT NULL UNIQUE,
    source_id VARCHAR(100) NOT NULL,
    target_id VARCHAR(100) NOT NULL,
    rule_a TEXT,
    rule_b TEXT,
    rule_c TEXT,
    edge_type VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CREATE INDEXES
-- ============================================
CREATE INDEX idx_flow_nodes_node_id ON t_flow_nodes(node_id);
CREATE INDEX idx_flow_edges_edge_id ON t_flow_edges(edge_id);
CREATE INDEX idx_flow_edges_source_id ON t_flow_edges(source_id);
CREATE INDEX idx_flow_edges_target_id ON t_flow_edges(target_id);

-- ============================================
-- COMMENTS
-- ============================================
COMMENT ON TABLE t_flow_nodes IS 'Stores flow diagram nodes with position and custom data fields';
COMMENT ON TABLE t_flow_edges IS 'Stores connections between flow nodes with rules and conditions';
COMMENT ON COLUMN t_flow_nodes.node_id IS 'Unique identifier for React Flow integration';
COMMENT ON COLUMN t_flow_edges.edge_type IS 'Type of edge: horizontal or vertical';
