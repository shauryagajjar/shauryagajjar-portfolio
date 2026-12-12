import { renderToString } from 'react-dom/server';
import App from '../src/App';

/** Renders the portfolio to static HTML so crawlers get real content. */
export function render(): string {
  return renderToString(<App />);
}
