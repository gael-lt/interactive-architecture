import type {ReactNode} from "react";

export type Explanation = {
    tooltip: (...params: string[]) => ReactNode,
    detailedExplanation: (...params: string[]) => ReactNode
}