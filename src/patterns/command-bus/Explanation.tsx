import type {ReactNode} from "react";

export type Explanation = {
    tooltip: (...params: string[]) => string,
    detailedExplanation: (...params: string[]) => ReactNode
}