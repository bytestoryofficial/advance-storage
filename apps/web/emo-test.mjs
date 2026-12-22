import { serializeStyles } from '@emotion/serialize';
import { compile, serialize, stringify, middleware } from 'stylis';
const s = serializeStyles([
  {
    display: 'flex',
    ['[data-app-revealed="true"] &']: { '& > :nth-child(1)': { animation: 'x 1s' } },
  },
]);
console.log(serialize(compile(`.css-h{${s.styles}}`), middleware([stringify])));
