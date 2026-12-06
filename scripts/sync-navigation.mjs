import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const irvin = new URL("../frontendirvin/", import.meta.url);
const alberto = new URL("../alpha-inventario-front/", import.meta.url);
const require = createRequire(new URL("package.json", irvin));
const postcss = require("postcss");
const read = (base, path) => readFileSync(new URL(path, base), "utf8").replace(/\r\n/g, "\n");
const generated = "Generated from frontendirvin by scripts/sync-navigation.mjs.";
const check = process.argv.includes("--check");

function output(path, content) {
    const file = new URL(path, alberto);
    if (check) {
        if (read(alberto, path) !== content) throw Error(`${path} must be regenerated`);
    } else {
        writeFileSync(file, content);
    }
}

function mirrorComponent(name) {
    let source = read(irvin, `src/components/${name}.jsx`);
    if (name !== "Layout") {
        source = source
            .replace(/    useNavigate,\n/, "")
            .replace(/    NavLink,\n/, "")
            .replace(/import \{\s*\} from "react-router-dom";\n\n/, "")
            .replace('from "../context/AuthContext";', 'from "./shellAuth.js";')
            .replace(/    const navigate =\s*useNavigate\(\);\n\n/, "")
            .replace(/\n            navigate\("\/login", \{ replace: true \}\);\n/, "\n")
            .replace(/<a(\s+href=\{\s*urlComplementarios\([\s\S]*?)<\/a>/g, "<ComplementaryLink$1</ComplementaryLink>")
            .replace(/style=\{claseNav\(\{ isActive: false \}\)\}/g, "style={claseNav}");
        source = 'import { NavLink, ComplementaryLink } from "./shellLinks.jsx";\n' + source;
    }
    output(`src/components/${name}.jsx`, `// ${generated}\n${source}`);
}

const select = /^(?::root(?:$|\s)|\.(?:app-shell|app-main|contenido|mobile-header|menu-button|sidebar(?:$|[-. :])|brand-mark|btn-secondary|cliente-shell|cliente-header|cliente-brand|cliente-content))/;
function navStyles(input) {
    const parsed = postcss.parse(input);
    parsed.walkRules(rule => {
        const selectors = rule.selectors.filter(selector => select.test(selector));
        if (!selectors.length) rule.remove();
        else rule.selectors = selectors;
    });
    parsed.walkComments(comment => comment.remove());
    parsed.walkAtRules(rule => {
        if (!rule.nodes?.length) rule.remove();
    });
    return parsed.toString().trim();
}

for (const name of ["Layout", "Sidebar", "ClienteLayout"]) mirrorComponent(name);
output("src/navigation.css", `/* ${generated} */\n${navStyles(read(irvin, "src/styles/global.css"))}\n\n${navStyles(read(irvin, "src/styles/security.css"))}\n`);
