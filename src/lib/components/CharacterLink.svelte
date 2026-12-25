<script>
	import { resolve } from '$app/paths';

	let { character } = $props();
</script>

<a href={resolve('/characters/[slug]', { slug: character._id })} class="character-link">
	<p>{character.name}</p>
</a>

<style>
	.character-link {
		display: flex;
		margin: 0.4rem;
		align-items: center;
		text-align: center;
		justify-content: center;
		border-radius: 0.25rem;
		border: 0.2rem solid var(--color-card-stroke);
		color: var(--color-dark-shade);
	}

	.character-link:hover {
		background-color: var(--color-card-highlight);
		color: var(--color-bg);
	}
</style>
