import { render } from 'preact';
import { App } from './ui/App';
import { registerSW } from './ui/sw-register.js';
import './ui/styles.css';

render(<App />, document.getElementById('app')!);
registerSW();
