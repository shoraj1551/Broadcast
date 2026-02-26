const axios = require('axios');
const cheerio = require('cheerio');

async function fetchMatchScore(url) {
    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        const $ = cheerio.load(data);

        // Resilient Scraping Strategy: Look for specific selectors FIRST, then fall back to body text search
        let teamA = $('.team-a-name').text().trim();
        let teamB = $('.team-b-name').text().trim();
        let scoreText = $('.score-text').first().text().trim() || $('.card-body, .score-card').text().trim();

        if (!teamA || teamA === 'Team A') {
            // Fallback: Find <h2> or <h3> that might contain names
            teamA = $('h2, h3, .team-name').first().text().trim() || 'Team A';
        }

        // Search for patterns like "123/4" or "Runs: 123" in the whole page if needed
        const bodyText = $('body').text();
        const scorePattern = /(\d+)\/(\d+)\s*\((\d+)\.?(\d*)\)/;
        const fallbackMatch = bodyText.match(scorePattern);

        let runs = 0, wickets = 0, overs = 0, balls = 0;
        const activeMatch = (scoreText.match(scorePattern) || fallbackMatch);

        if (activeMatch) {
            runs = parseInt(activeMatch[1]);
            wickets = parseInt(activeMatch[2]);
            overs = parseInt(activeMatch[3]);
            balls = parseInt(activeMatch[4] || 0);
        } else {
            // Even more desperate fallback: Look for "TOTAL: 120"
            const totalMatch = bodyText.match(/TOTAL[:\s]+(\d+)/i);
            if (totalMatch) runs = parseInt(totalMatch[1]);
        }

        return {
            battingTeam: teamA,
            bowlingTeam: teamB || 'Team B',
            runs,
            wickets,
            overs,
            balls,
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        console.error('Scraping Error:', error.message);
        return null; // Return null on failure
    }
}

module.exports = { fetchMatchScore };
