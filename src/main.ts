import { Game } from './Game';

// Remove loading indicator
const loadingElement = document.getElementById('loading');
if (loadingElement) {
  loadingElement.style.display = 'none';
}

// Initialize game
window.addEventListener('load', () => {
  new Game();
});
