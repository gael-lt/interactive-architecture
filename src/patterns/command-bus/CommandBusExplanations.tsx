import patternsStyles from './Explanation.module.css';
import styles from './CommandBusIntro.module.css';
import type {Explanation} from "./Explanation.tsx";
import type {ReactNode} from "react";

export const commandBusIntro: ReactNode =
    <>
        <div className={styles.intro}>
            <h2 className={styles.heading}>About the Command Bus</h2>
            <p className={styles.body}>
                A <span className={patternsStyles.command}>Command</span> is an object that describes an intent to
                change state. A <span className={patternsStyles.commandBus}>Command Bus</span> receives <span className={patternsStyles.command}>commands</span> from
                producers and routes them to the one <span className={patternsStyles.commandHandler}>handler</span> that knows how to
                execute each kind.
            </p>
            <p className={styles.body}>
                Producers stay decoupled from consumers: the <span className={patternsStyles.client}>client</span> only knows how
                to build <span className={patternsStyles.command}>commands</span>, the <span className={patternsStyles.command}>handlers</span> only know how to execute them, and
                the <span className={patternsStyles.commandBus}>bus</span> owns the wiring in between.
            </p>
            <p className={styles.hint}>
                Click a button on the diagram to step through a dispatch.
            </p>
        </div>
    </>

export const clientStep: Explanation = {
    tooltip: (...params: string[]) => `The client dispatches a ${params[0]} command.`,
    detailedExplanation: (...params: string[]) =>
        <>
            <p>
                The <span className={patternsStyles.client}>client</span> builds a <span className={patternsStyles.command}>{params[0]}</span> command carrying the
                target item id and the data to allow state mutation, then hands it to the <span className={patternsStyles.commandBus}>Command Bus</span>.
            </p>
            <p>
                The <span className={patternsStyles.client}>client</span> never knows which <span className={patternsStyles.commandHandler}>handler</span> will run. It only knows how to
                describe the intent as a <span className={patternsStyles.command}>command</span> object.
            </p>
        </>
}

export const commandBusStep: Explanation = {
    tooltip: (...params: string[]) => `The Command Bus routes the ${params[0]} command to the corresponding Command Handler.`,
    detailedExplanation: (...params: string[]) =>
        <>
            <p>
                The <span className={patternsStyles.commandBus}>bus</span> routes the <span className={patternsStyles.command}>{params[0]}</span> command to the corresponding <span className={patternsStyles.commandHandler}>handler</span>.
                Each <span className={patternsStyles.command}>command</span> can only be matched to a single <span className={patternsStyles.commandHandler}>handler</span>.
            </p>
            <p>
                This indirection is the whole point of the pattern: producers
                and consumers remain fully decoupled, so either side can evolve
                independently without affecting the other.
            </p>
        </>
}

export const handlerStep: Explanation = {
    tooltip: (...params: string[]) => `The Command Handler handles the ${params[0]} command.`,
    detailedExplanation: (...params: string[]) =>
        <>
            <p>
                The <span className={patternsStyles.commandHandler}>{params[1]}</span> executes the <span className={patternsStyles.command}>{params[0]}</span> command — the place where the side
                effect actually happens.
            </p>
            <p>
                It may either complete silently or return a value, depending on the chosen implementation.
            </p>
        </>
}
