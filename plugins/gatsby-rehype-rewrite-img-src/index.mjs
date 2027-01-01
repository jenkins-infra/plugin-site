import {visit} from 'unist-util-visit';

const plugin = ({
    htmlAst,
    htmlNode,
}) => {

    visit(htmlAst, {tagName: 'img'}, (node) => {
        const src = node.properties?.src;
        const base = htmlNode.context.url;
        if (!src?.trim() || !URL.canParse(src, base)) {
            return;
        }
        node.properties = {...node.properties, src: new URL(src, base).toString()};
        return node;
    });

    return htmlAst;
};
export default plugin;
