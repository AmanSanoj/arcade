export interface Game {
	slug: string;
	title: string;
	description: string;
}

export const games: Game[] = [
	{
		slug: 'clicker',
		title: 'Clicker',
		description: 'Tap the target and push your high score.'
	},
	{
		slug: 'dash',
		title: 'Dash',
		description: 'An endless runner with simple jump timing.'
	},
	{
		slug: 'snake',
		title: 'Snake',
		description: 'Classic grid navigation with a modern feel.'
	},
	{
		slug: 'breakout',
		title: 'Breakout',
		description: 'Clear the bricks with precise paddle control.'
	},
	{
		slug: 'spaceshooter',
		title: 'Space Shooter',
		description: 'Defend against enemies and rack up the score.'
	},
	{
		slug: 'pong',
		title: 'Pong',
		description: 'Defend your side and keep the ball in play.'
	}
];
