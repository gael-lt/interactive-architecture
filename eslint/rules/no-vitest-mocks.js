/**
 * Forbids usage of Vitest mocking functions, enforcing hand-rolled test doubles instead.
 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow usage of `vi.fn()`, `vi.spyOn()`, `vi.mock()`, `vi.mocked()`, and `vi.hoisted()` — use custom test doubles instead.',
    },
    schema: [],
    messages: {
      noVitestMocks: 'Do not use {{method}} — use a custom test double instead.',
    },
  },
  create(context) {
    const mockMethods = new Set(['fn', 'spyOn', 'mock', 'mocked', 'hoisted']);
    return {
      CallExpression(node) {
        const callee = node.callee;
        if (
          callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          callee.object.name === 'vi' &&
          callee.property.type === 'Identifier' &&
          mockMethods.has(callee.property.name)
        ) {
          context.report({
            node,
            messageId: 'noVitestMocks',
            data: { method: `vi.${callee.property.name}()` },
          });
        }
      },
    };
  },
};
