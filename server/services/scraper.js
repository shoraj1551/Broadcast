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

        // Hypothetical Selectors (You will need to inspect CricHeroes/any site for real IDs)
        // These are placeholders based on common class names
        const teamA = $('.team-a-name').text().trim() || 'Team A';
        const teamB = $('.team-b-name').text().trim() || 'Team B';

        const scoreText = $('.score-text').first().text().trim(); // e.g. "120/4 (15.2)"

        let runs = 0, wickets = 0, overs = 0, balls = 0;

        // Simple Regex for standard "123/4 (10.2)" format
        const scoreMatch = scoreText.match(/(\d+)\/(\d+)\s*\((\d+)\.?(\d*)\)/);
        if (scoreMatch) {
            runs = parseInt(scoreMatch[1]);
            wickets = parseInt(scoreMatch[2]);
            const overMajor = parseInt(scoreMatch[3]);
            const overMinor = parseInt(scoreMatch[4] || 0);
            overs = overMajor;
            balls = overMinor;
        }

        return {
            battingTeam: teamA,
            bowlingTeam: teamB,
            runs,
            wickets,
            overs,
            balls
        };
    } catch (error) {
        console.error('Scraping Error:', error.message);
        return null; // Return null on failure
    }
}

module.exports = { fetchMatchScore };
