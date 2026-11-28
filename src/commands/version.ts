import { getVersion } from '../util/getVersion.js';
import { Command } from './index.js';

export default {
	data: {
		name: 'version',
		description: 'Gets the current version of Praevor',
	},
	async execute(interaction) {
		await interaction.deferReply();

		const version = await getVersion();
		interaction.editReply(`Commit hash: ${version.version} \nRelease date: <t:${version.releaseDate}:f>`);
	},
} satisfies Command;
