import { mount } from 'svelte';
import '@my-wiki/core/theme.css';
import './popup.css';
import Popup from './Popup.svelte';

mount(Popup, { target: document.getElementById('app')! });
