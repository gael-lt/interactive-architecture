import {
	Children,
	createElement,
	Fragment,
	isValidElement,
	type PropsWithChildren,
	type ReactElement,
	type ReactNode,
} from "react";

export type Vocabulary = Readonly<Record<string, string | undefined>>;

export function emphasize(
	content: ReactNode,
	vocabulary: Vocabulary,
): ReactNode {
	const termPattern = createTermPattern(vocabulary);

	function emphasizeNode(node: ReactNode): ReactNode {
		if (typeof node === "string") {
			const parts = node
				.split(termPattern)
				.map((part) => emphasizeTerm(part, vocabulary));
			return createElement(Fragment, null, ...parts);
		}
		if (isFragment(node)) {
			return <>{Children.map(node.props.children, emphasizeNode)}</>;
		}
		return node;
	}

	return Children.map(content, emphasizeNode);
}

function createTermPattern(vocabulary: Vocabulary): RegExp {
	const longestFirst = Object.keys(vocabulary).sort(
		(left, right) => right.length - left.length,
	);
	return new RegExp(`(?<![\\w-])(${longestFirst.join("|")})(?![\\w-])`, "gi");
}

function emphasizeTerm(text: string, vocabulary: Vocabulary): ReactNode {
	const className = vocabulary[text] ?? vocabulary[text.toLowerCase()];
	return className ? <span className={className}>{text}</span> : text;
}

function isFragment(node: ReactNode): node is ReactElement<PropsWithChildren> {
	return isValidElement(node) && node.type === Fragment;
}
