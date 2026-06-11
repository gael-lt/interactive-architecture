import {
    ArchitecturePatternDiagram,
    type PatternConfig,
} from '../ArchitecturePatternDiagram.tsx';
import {Database} from './Database.tsx';
import {DatabaseNode} from './DatabaseNode.tsx';
import {ReadItemController} from './ReadItemController.tsx';
import {ReadItemControllerNode} from './ReadItemControllerNode.tsx';
import {TransactionScriptClient} from './TransactionScriptClient.tsx';
import {TransactionScriptClientNode} from './TransactionScriptClientNode.tsx';
import {transactionScriptPatternIntro} from './TransactionScriptPatternIntro.tsx';
import {UpdateItemController} from './UpdateItemController.tsx';
import {UpdateItemControllerNode} from './UpdateItemControllerNode.tsx';

const nodeTypes = {
    TransactionScriptClient: TransactionScriptClientNode,
    UpdateItemController: UpdateItemControllerNode,
    ReadItemController: ReadItemControllerNode,
    Database: DatabaseNode,
};

const createPattern: PatternConfig['createPattern'] = (context) => {
    const database = new Database(context);
    const updateController = new UpdateItemController(context, database);
    const readController = new ReadItemController(context, database);
    const client = new TransactionScriptClient(context, updateController, readController);

    // Seed the database with initial items by calling save()
    const initialItems: Array<{id: string; shape: 'square' | 'triangle' | 'circle'; color: 'cyan' | 'violet' | 'orange'}> = [
        {id: 'item-1', shape: 'square', color: 'cyan'},
        {id: 'item-2', shape: 'triangle', color: 'violet'},
        {id: 'item-3', shape: 'circle', color: 'orange'},
    ];

    context.autoResume = true;
    for (const item of initialItems) {
        void database.save(item);
    }
    context.autoResume = false;

    return {
        components: [client, updateController, readController, database],
        edges: [
            {source: client, target: updateController},
            {source: client, target: readController},
            {source: updateController, target: database},
            {source: readController, target: database},
        ],
    };
};

const config: PatternConfig = {
    nodeTypes,
    createPattern,
    intro: transactionScriptPatternIntro,
};

export function TransactionScriptPatternDiagram() {
    return <ArchitecturePatternDiagram config={config} />;
}
