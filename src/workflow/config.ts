interface structuredDoc {
    path: string;
    type: string;
    content: string;
} 

interface chunkMetadata {
    path: string;
    type: string;
    content: string;
    date: Date;
}

const promptWeeklyProgress = 'Engineer Weekly Progress'

export { type structuredDoc, type chunkMetadata, promptWeeklyProgress };