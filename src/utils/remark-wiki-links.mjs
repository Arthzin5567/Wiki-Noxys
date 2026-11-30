
import { slugify } from './slugify.mjs';

export function remarkWikiLinks() {
  return (tree) => {
    function transform(node) {
      if (!node.children) return;

      const newChildren = [];

      for (const child of node.children) {
        // Não transforma conteúdo dentro de links ou códigos.
        if (
          child.type === 'link' ||
          child.type === 'linkReference' ||
          child.type === 'inlineCode'
        ) {
          newChildren.push(child);
          continue;
        }

        if (child.type !== 'text') {
          transform(child);
          newChildren.push(child);
          continue;
        }

        const parts = child.value.split(
          /(\[\[[^\]]+\]\])/g
        );

        for (const part of parts) {
          const match = part.match(/^\[\[(.+)\]\]$/);

          if (!match) {
            if (part) {
              newChildren.push({
                type: 'text',
                value: part,
              });
            }
            continue;
          }

          const [target, label] = match[1]
            .split('|')
            .map((value) => value.trim());

          const slug = slugify(target);

          newChildren.push({
            type: 'link',
            url: `/wiki/${slug}`,
            children: [
              {
                type: 'text',
                value: label || target,
              },
            ],
          });
        }
      }

      node.children = newChildren;
    }

    transform(tree);
  };
}
