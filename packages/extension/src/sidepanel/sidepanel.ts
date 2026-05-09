import { mount } from 'svelte';
import '@my-wiki/core/theme.css';
import './sidepanel.css';
import Panel from './Panel.svelte';

mount(Panel, { target: document.getElementById('app')! });
