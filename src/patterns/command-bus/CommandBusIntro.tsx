import styles from './CommandBusIntro.module.css';

export function CommandBusIntro() {
    return (
        <div className={styles.intro}>
            <h2 className={styles.heading}>About the Command Bus</h2>
            <p className={styles.body}>
                A <strong>Command</strong> is an object that describes an intent to
                change state. A <strong>Command Bus</strong> receives commands from
                producers and routes them to the one handler that knows how to
                execute each kind.
            </p>
            <p className={styles.body}>
                Producers stay decoupled from consumers: the client only knows how
                to build commands, the handlers only know how to execute them, and
                the bus owns the wiring in between.
            </p>
            <p className={styles.hint}>
                Click a button on the diagram to step through a dispatch.
            </p>
        </div>
    );
}
