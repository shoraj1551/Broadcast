'use client';

// A helper to draw the score overlay on the canvas
export function drawScoreOverlay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: any
) {
    // safe area
    const margin = 40;
    const barHeight = 80;
    const y = height - barHeight - margin;
    const x = margin;
    const w = width - (margin * 2);

    // Default font
    ctx.font = 'bold 24px Arial';
    ctx.textBaseline = 'middle';

    // 1. Background Gradient
    const gradient = ctx.createLinearGradient(x, y, x + w, y);
    gradient.addColorStop(0, '#1e3a8a'); // blue-900
    gradient.addColorStop(0.5, '#000000'); // black
    gradient.addColorStop(1, '#1e3a8a'); // blue-900

    ctx.fillStyle = gradient;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.fillRect(x, y, w, barHeight);
    ctx.shadowBlur = 0;

    // 2. Batting Team Name
    ctx.fillStyle = '#1e40af'; // brighter blue bg
    ctx.fillRect(x, y, 200, barHeight);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(state.battingTeam, x + 100, y + (barHeight / 2));

    // 3. Score (Runs/Wickets)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 200, y, 160, barHeight);

    ctx.fillStyle = '#000000';
    ctx.font = '900 40px Arial';
    ctx.fillText(`${state.runs}/${state.wickets}`, x + 280, y + (barHeight / 2));

    // 4. Overs
    ctx.fillStyle = '#facc15'; // yellow
    ctx.font = '30px Courier New';
    ctx.textAlign = 'left';
    ctx.fillText(`${state.overs}.${state.balls}`, x + 380, y + (barHeight / 2));

    ctx.font = '14px Arial';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('OVERS', x + 440, y + (barHeight / 2) + 2);

    // 5. Bowler (Right Side)
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.bowler, x + w - 20, y + 25);

    ctx.font = '12px Arial';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('BOWLING', x + w - 20, y + 55);

    // 6. Target (Floating)
    // ctx.fillStyle = '#7f1d1d';
    // ctx.fillRect(x + w - 200, y - 30, 200, 30);
    // ctx.fillStyle = '#fff';
    // ctx.font = '16px monospace';
    // ctx.textAlign = 'center';
    // ctx.fillText('TARGET: 185', x + w - 100, y - 15);
}

export type AdPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'bottom-center' | 'top-center';

export function drawAdOverlay(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    adImage: HTMLImageElement | null,
    position: AdPosition = 'bottom-center',
    sizePercent: number = 0.15, // 15% of height by default
    opacity: number = 1.0
) {
    if (!adImage) return;

    const bannerHeight = h * sizePercent;
    const aspectRatio = adImage.width / adImage.height;
    const bannerWidth = bannerHeight * aspectRatio;

    let x = 0;
    let y = 0;
    const margin = 20;

    switch (position) {
        case 'top-left':
            x = margin;
            y = margin;
            break;
        case 'top-right':
            x = w - bannerWidth - margin;
            y = margin;
            break;
        case 'top-center':
            x = (w - bannerWidth) / 2;
            y = margin;
            break;
        case 'bottom-left':
            x = margin;
            y = h - bannerHeight - 120; // Avoid score overlay area roughly
            break;
        case 'bottom-right':
            x = w - bannerWidth - margin;
            y = h - bannerHeight - 120;
            break;
        case 'bottom-center':
        default:
            x = (w - bannerWidth) / 2;
            y = h - bannerHeight - 120; // Above score
            break;
    }

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(adImage, x, y, bannerWidth, bannerHeight);
    ctx.restore();
}
