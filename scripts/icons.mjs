import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as lucide from 'lucide-react';
import { writeFileSync } from 'node:fs';

// Same version as the React hub. Static pages need no runtime dependency.
const names = ['Divide','Calculator','Apple', 'Armchair', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'BookOpen', 'BrickWall', 'ChartLine', 'ChartPie', 'Check', 'Circle', 'Clapperboard', 'Construction', 'Cookie', 'Dice5', 'Download', 'Dumbbell', 'EllipsisVertical', 'Eye', 'FileText', 'Flame', 'FlaskConical', 'Gamepad2', 'Hand', 'House', 'Leaf', 'Library', 'Lightbulb', 'ListOrdered', 'Microscope', 'Milk', 'Notebook', 'Package', 'PaintRoller', 'PanelsTopLeft', 'PartyPopper', 'Pause', 'Play', 'Puzzle', 'RefreshCw', 'Rocket', 'RotateCcw', 'RotateCw', 'Share', 'ShoppingBasket', 'Sparkles', 'Star', 'Target', 'TreeDeciduous', 'TreePalm', 'TriangleRight', 'Trophy', 'Volume2', 'VolumeX', 'WifiOff', 'X'];
const symbols = names.map(name => {
  const svg = renderToStaticMarkup(createElement(lucide[name]));
  return svg.replace('<svg ', '<symbol id="'+name+'" ').replace('width="24" height="24"', '').replace('</svg>', '</symbol>');
});
writeFileSync('public/assets/lucide.svg', '<svg xmlns="http://www.w3.org/2000/svg">\n' + symbols.join('\n') + '\n</svg>\n');
