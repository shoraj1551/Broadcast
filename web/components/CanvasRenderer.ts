'use client';

// A helper to draw the score overlay on the canvas
export function drawScoreOverlay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: any
) {
    const theme = state.theme || 'modern';

    switch (theme) {
        case 'minimal':
            drawMinimalScore(ctx, width, height, state);
            break;
        case 'classic':
            drawClassicScore(ctx, width, height, state);
            break;
        case 'modern':
        default:
            drawModernScore(ctx, width, height, state);
            break;
    }
}

function drawModernScore(ctx: CanvasRenderingContext2D, width: number, height: number, state: any) {
    const barW = 600;
    const barH = 60;
    const x = (width - barW) / 2;
    const y = height - barH - 40;

    ctx.save();

    // Pill background
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 15;
    const grad = ctx.createLinearGradient(x, y, x + barW, y);
    grad.addColorStop(0, '#0f172a'); // slate-900
    grad.addColorStop(1, '#1e3a8a'); // blue-900
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 30);
    ctx.fill();

    // Team Label
    ctx.fillStyle = '#3b82f6'; // blue-500
    ctx.beginPath();
    ctx.roundRect(x + 5, y + 5, 120, barH - 10, 25);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.battingTeam.toUpperCase(), x + 65, y + (barH / 2));

    // Score
    ctx.font = '900 32px Arial';
    ctx.fillText(`${state.runs}/${state.wickets}`, x + 230, y + (barH / 2));

    // Overs
    ctx.fillStyle = '#facc15';
    ctx.font = '24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${state.overs}.${state.balls}`, x + 320, y + (barH / 2));

    ctx.font = '10px Arial';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('OVERS', x + 380, y + (barH / 2));

    // Bowler
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(state.bowler, x + barW - 20, y + (barH / 2));

    ctx.restore();
}

function drawClassicScore(ctx: CanvasRenderingContext2D, width: number, height: number, state: any) {
    const margin = 0; // Full width for classic
    const barHeight = 60;
    const y = height - barHeight;
    const x = 0;
    const w = width;

    ctx.save();

    // Background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(x, y, w, barHeight);

    // Accent top border
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(x, y, w, 4);

    ctx.textBaseline = 'middle';

    // Team
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(state.battingTeam, x + 40, y + (barHeight / 2));

    // Score
    ctx.textAlign = 'center';
    ctx.font = '900 36px Arial';
    ctx.fillText(`${state.runs}/${state.wickets}`, width / 2, y + (barHeight / 2));

    // Overs
    ctx.textAlign = 'right';
    ctx.fillStyle = '#facc15';
    ctx.font = '24px Arial';
    ctx.fillText(`${state.overs}.${state.balls} Ovr`, width - 40, y + (barHeight / 2));

    ctx.restore();
}

function drawMinimalScore(ctx: CanvasRenderingContext2D, width: number, height: number, state: any) {
    const w = 220;
    const h = 80;
    const x = 40;
    const y = height - h - 40;

    ctx.save();

    // Semi-transparent dark background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.stroke();

    ctx.textBaseline = 'middle';

    // Team & Score
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Arial';
    ctx.fillText(state.battingTeam, x + 15, y + 25);

    ctx.font = '900 28px Arial';
    ctx.fillText(`${state.runs}/${state.wickets}`, x + 15, y + 55);

    // Overs (Vertical indicator or small text)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`${state.overs}.${state.balls}`, x + w - 15, y + 55);

    ctx.restore();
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

/**
 * Draw a persistent logo bug in a corner
 */
export function drawLogoBug(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    logoImage: HTMLImageElement | null,
    position: 'top-left' | 'top-right' = 'top-right',
    size: number = 60
) {
    if (!logoImage) return;

    const margin = 30;
    const aspectRatio = logoImage.width / logoImage.height;
    const logoWidth = size * aspectRatio;
    const logoHeight = size;

    let x = (position === 'top-left') ? margin : (w - logoWidth - margin);
    let y = margin;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.drawImage(logoImage, x, y, logoWidth, logoHeight);
    ctx.restore();
}

/**
 * Draw a statistic overlay slide
 */
export function drawStatsSlide(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    title: string,
    data: string[]
) {
    const slideW = 400;
    const slideH = 200;
    const x = (w - slideW) / 2;
    const y = (h - slideH) / 2;

    ctx.save();

    // Background blur/shadow
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 20;

    // Main Box
    const grad = ctx.createLinearGradient(x, y, x, y + slideH);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.95)'); // slate-900
    grad.addColorStop(1, 'rgba(30, 58, 138, 0.95)'); // blue-900
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, slideW, slideH, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.stroke();

    // Title
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.toUpperCase(), x + (slideW / 2), y + 40);

    // Divider
    ctx.beginPath();
    ctx.moveTo(x + 50, y + 60);
    ctx.lineTo(x + slideW - 50, y + 60);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.stroke();

    // Data Items
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    data.forEach((line, i) => {
        ctx.fillStyle = i === data.length - 1 ? '#facc15' : '#e2e8f0';
        ctx.fillText(line, x + 40, y + 90 + (i * 30));
    });

    ctx.restore();
}
