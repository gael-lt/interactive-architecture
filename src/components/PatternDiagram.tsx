import { ReactFlow, Background } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import styles from "./PatternDiagram.module.css";

export function PatternDiagram() {
  return (
    <div className={styles.diagramContainer}>
      <ReactFlow>
        <Background />
      </ReactFlow>
    </div>
  );
}
