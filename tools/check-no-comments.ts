import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import ts from "typescript";

type CommentRange = { readonly start: number; readonly end: number };

type CommentViolation = {
	readonly path: string;
	readonly line: number;
	readonly column: number;
	readonly text: string;
};

const SCRIPT_EXTENSIONS = new Set([
	".ts",
	".tsx",
	".js",
	".jsx",
	".mjs",
	".cjs",
]);
const STYLE_EXTENSIONS = new Set([".css"]);
const CHECKED_EXTENSIONS = new Set([...SCRIPT_EXTENSIONS, ...STYLE_EXTENSIONS]);
const EXCLUDED_PREFIXES = [".agents/", ".claude/"];
const ALLOWED_DIRECTIVES = [
	/^\/\/\s*biome-ignore/,
	/^\/\*\s*biome-ignore/,
	/^\/\/\/\s*<reference/,
];
const STYLE_COMMENT_OPEN = "/*";
const STYLE_COMMENT_CLOSE = "*/";
const STYLE_QUOTES = new Set(['"', "'"]);
const PREVIEW_LENGTH = 60;

const isCheckedPath = (path: string): boolean =>
	CHECKED_EXTENSIONS.has(extname(path)) &&
	!EXCLUDED_PREFIXES.some((prefix) => path.startsWith(prefix));

const isAllowedDirective = (text: string): boolean =>
	ALLOWED_DIRECTIVES.some((directive) => directive.test(text));

const scriptKindOf = (path: string): ts.ScriptKind =>
	path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;

const isDocumentationNode = (node: ts.Node): boolean =>
	node.kind >= ts.SyntaxKind.FirstJSDocNode &&
	node.kind <= ts.SyntaxKind.LastJSDocNode;

const collectTokens = (node: ts.Node, sourceFile: ts.SourceFile): ts.Node[] => {
	const children = node
		.getChildren(sourceFile)
		.filter((child) => !isDocumentationNode(child));
	if (children.length === 0) {
		return [node];
	}
	return children.flatMap((child) => collectTokens(child, sourceFile));
};

const commentRangesAround = (
	source: string,
	token: ts.Node,
): CommentRange[] => {
	if (token.kind === ts.SyntaxKind.JsxText) {
		return [];
	}
	return [
		...(ts.getLeadingCommentRanges(source, token.pos) ?? []),
		...(ts.getTrailingCommentRanges(source, token.end) ?? []),
	].map(({ pos, end }) => ({ start: pos, end }));
};

const uniqueByStart = (ranges: readonly CommentRange[]): CommentRange[] => [
	...new Map(ranges.map((range) => [range.start, range])).values(),
];

const findScriptComments = (path: string, source: string): CommentRange[] => {
	const sourceFile = ts.createSourceFile(
		path,
		source,
		ts.ScriptTarget.Latest,
		true,
		scriptKindOf(path),
	);
	const ranges = collectTokens(sourceFile, sourceFile).flatMap((token) =>
		commentRangesAround(source, token),
	);
	return uniqueByStart(ranges);
};

const skipStyleString = (source: string, openingIndex: number): number => {
	const quote = source[openingIndex];
	let index = openingIndex + 1;
	while (index < source.length && source[index] !== quote) {
		index += source[index] === "\\" ? 2 : 1;
	}
	return index + 1;
};

const findStyleComments = (source: string): CommentRange[] => {
	const ranges: CommentRange[] = [];
	let index = 0;
	while (index < source.length) {
		if (STYLE_QUOTES.has(source[index])) {
			index = skipStyleString(source, index);
			continue;
		}
		if (!source.startsWith(STYLE_COMMENT_OPEN, index)) {
			index += 1;
			continue;
		}
		const closingIndex = source.indexOf(
			STYLE_COMMENT_CLOSE,
			index + STYLE_COMMENT_OPEN.length,
		);
		const end =
			closingIndex === -1
				? source.length
				: closingIndex + STYLE_COMMENT_CLOSE.length;
		ranges.push({ start: index, end });
		index = end;
	}
	return ranges;
};

const findComments = (path: string, source: string): CommentRange[] =>
	STYLE_EXTENSIONS.has(extname(path))
		? findStyleComments(source)
		: findScriptComments(path, source);

const toViolation = (
	path: string,
	source: string,
	range: CommentRange,
): CommentViolation => {
	const before = source.slice(0, range.start).split("\n");
	const text = source.slice(range.start, range.end).replace(/\s+/g, " ");
	return {
		path,
		line: before.length,
		column: before[before.length - 1].length + 1,
		text: text.slice(0, PREVIEW_LENGTH),
	};
};

const findViolations = (path: string): CommentViolation[] => {
	const source = readFileSync(path, "utf8");
	return findComments(path, source)
		.filter(
			(range) => !isAllowedDirective(source.slice(range.start, range.end)),
		)
		.map((range) => toViolation(path, source, range));
};

const listTrackedFiles = (): string[] =>
	execFileSync("git", ["ls-files"], { encoding: "utf8" })
		.split("\n")
		.filter(Boolean);

const formatViolation = ({
	path,
	line,
	column,
	text,
}: CommentViolation): string => `${path}:${line}:${column}  ${text}`;

const requestedPaths = process.argv.slice(2);
const paths = (
	requestedPaths.length > 0 ? requestedPaths : listTrackedFiles()
).filter(isCheckedPath);
const violations = paths.flatMap(findViolations);

if (violations.length > 0) {
	console.error(violations.map(formatViolation).join("\n"));
	console.error(
		`\n${violations.length} comment(s) found. Code must be self-explanatory; remove them.`,
	);
	process.exit(1);
}
