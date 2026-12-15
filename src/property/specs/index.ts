import type { PropertySpec } from '../types';
import { arrayStringSpecs } from './array-string';
import { searchStackSpecs } from './search-stack';
import { graphTreeSpecs } from './graph-tree';
import { dpBacktrackingSpecs } from './dp-backtracking';
import { bitSpecs } from './bit';
import { mathSpecs } from './math';
import { arrayStringA } from './array-string-a';
import { arrayStringB } from './array-string-b';
import { arrayStringC } from './array-string-c';
import { arrayStringD } from './array-string-d';
import { arrayStringE } from './array-string-e';
import { searchStackA } from './search-stack-a';
import { searchStackB } from './search-stack-b';
import { searchStackC } from './search-stack-c';
import { searchStackD } from './search-stack-d';
import { graphTreeA } from './graph-tree-a';
import { graphTreeB } from './graph-tree-b';
import { graphTreeC } from './graph-tree-c';
import { graphTreeD } from './graph-tree-d';
import { graphTreeE } from './graph-tree-e';
import { graphTreeF } from './graph-tree-f';
import { graphTreeG } from './graph-tree-g';
import { graphTreeH } from './graph-tree-h';
import { graphTreeI } from './graph-tree-i';
import { dpBacktrackingA } from './dp-backtracking-a';
import { dpBacktrackingB } from './dp-backtracking-b';
import { dpBacktrackingC } from './dp-backtracking-c';
import { dpBacktrackingD } from './dp-backtracking-d';
import { dpBacktrackingE } from './dp-backtracking-e';
import { dpBacktrackingF } from './dp-backtracking-f';
import { dpBacktrackingG } from './dp-backtracking-g';
import { bitA } from './bit-a';
import { mathA } from './math-a';
import { mathB } from './math-b';
import { PROPERTY_EXEMPTIONS } from './exemptions';

export { PROPERTY_EXEMPTIONS };

export const PROPERTY_SPECS: PropertySpec[] = [
  ...arrayStringSpecs,
  ...searchStackSpecs,
  ...graphTreeSpecs,
  ...dpBacktrackingSpecs,
  ...bitSpecs,
  ...mathSpecs,
  ...arrayStringA,
  ...arrayStringB,
  ...arrayStringC,
  ...arrayStringD,
  ...arrayStringE,
  ...searchStackA,
  ...searchStackB,
  ...searchStackC,
  ...searchStackD,
  ...graphTreeA,
  ...graphTreeB,
  ...graphTreeC,
  ...graphTreeD,
  ...graphTreeE,
  ...graphTreeF,
  ...graphTreeG,
  ...graphTreeH,
  ...graphTreeI,
  ...dpBacktrackingA,
  ...dpBacktrackingB,
  ...dpBacktrackingC,
  ...dpBacktrackingD,
  ...dpBacktrackingE,
  ...dpBacktrackingF,
  ...dpBacktrackingG,
  ...bitA,
  ...mathA,
  ...mathB,
];
