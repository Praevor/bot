import { APIEmbed, AttachmentBuilder } from 'discord.js';
import { callERLCapi } from '../../util/callERLCapi.js';
import { getServerKey } from '../../util/getServerKey.js';
import { Command } from '../index.js';
import { Player } from '../../types/Player.js';
import { locToMap } from '../../util/locToMap.js';
import { isLimited } from '../../util/rateLimiter.js';

export default {
	data: {
		name: 'erlc-players',
		description: 'Get all ERLC players',
	},
	async execute(interaction) {
		await interaction.deferReply();
		if (!interaction.guildId) {
			await interaction.editReply({ content: 'You can only use this in a server' });
			return;
		}

		const isRateLimited = await isLimited(interaction.guildId);
		if (!isRateLimited.ok) {
			await interaction.editReply(isRateLimited.error);
			return;
		}
		if (isRateLimited.data) {
			await interaction.editReply(`Rate limited, try again in ${isRateLimited.data} seconds.`);
			return;
		}

		const apiKey = await getServerKey(interaction.guildId);

		if (!apiKey.ok) {
			await interaction.editReply({ content: apiKey.error });
			return;
		}

		const params = new URLSearchParams();
		params.append('Players', 'true');

		const res = await callERLCapi('/v2/server', apiKey.data, 'GET', undefined, params);

		if (!res.ok) {
			await interaction.editReply({ content: res.error });
			return;
		}

		const players = (res.data.body as any).Players as Player[];

		if (players.length === 0) {
			await interaction.editReply('No players in game');
			return;
		}

		const embed: APIEmbed = {
			title: 'ERLC Players',
			description: players.map((p) => `**${p.Player.split(':')[0]}**`).join('\n'),
		};

		await interaction.editReply({ embeds: [embed], content: 'Map of players is being made...' });

		const map = await locToMap(
			players.map((p) => ({
				id: Number(p.Player.split(':')[1]),
				team: p.Team,
				location: {
					x: p.Location.LocationX,
					z: p.Location.LocationZ,
				},
			})),
		);

		const file = new AttachmentBuilder(map, { name: 'players.png' });

		await interaction.editReply({ embeds: [embed], files: [file], content: '' });
	},
} satisfies Command;
