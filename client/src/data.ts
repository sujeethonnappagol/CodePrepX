import {patternSheet, patternSheetProblems} from './patternSheet';

export type Problem={title:string;difficulty:'Easy'|'Medium'|'Hard';pattern:string;topic:string;slug:string};
export const patterns:[string,string[]][] = patternSheet.map(([topic, groups]) => [topic, groups.map(([pattern]) => pattern)]);
export const problems:Problem[] = patternSheetProblems;
export const totalQuestions=problems.length;
