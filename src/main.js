import { Game } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    // Set canvas size to match container (21x16 grid with 60px tiles)
    canvas.width = 1260;  // 21 tiles × 60px
    canvas.height = 960;  // 16 tiles × 60px

    const game = new Game(canvas);
    // The QuizSystem is initialized and started within the Game constructor
    game.start();
});
