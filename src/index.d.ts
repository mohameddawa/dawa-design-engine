export type RGB = [number, number, number];
export type Direction = 'ltr' | 'rtl';
export type PhysicalSide = 'left' | 'right';
export type LogicalSide = 'inline-start' | 'inline-end';
export interface Tokens { [key: string]: string | number | Tokens }
export interface ContrastReport { ratio: number; aaNormal: boolean; aaLarge: boolean; aaaNormal: boolean; aaaLarge: boolean }
export function hexToRgb(hex: string): RGB;
export function rgbToHex(rgb: RGB): string;
export function hexToHsl(hex: string): [number, number, number];
export function contrastRatio(a: string,b: string): number;
export function contrastReport(a: string,b: string): ContrastReport;
export function typographyScale(base?: number,ratio?: number,steps?: number): number[];
export function tokensToCss(tokens: Tokens): string;
export function logicalSide(side: PhysicalSide,direction?: Direction): LogicalSide;
export function mixColors(a: string,b: string,amount?: number): string;
export function colorRamp(a: string,b: string,steps?: number): string[];
export function contrastMatrix(palette: Record<string,string>): Array<ContrastReport & {a:string;b:string}>;
export function spacingScale(base?: number,steps?: number): number[];
export function fluidTypography(minSize:number,maxSize:number,minViewport?:number,maxViewport?:number): string;
export function validateTokens(tokens: unknown): {valid:boolean;errors:string[]};
export function tokensToJson(tokens: Tokens): string;
export function physicalSide(side: LogicalSide,direction?: Direction): PhysicalSide;
