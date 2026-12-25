<script>
	import { resolve } from '$app/paths';

	let { character } = $props();
</script>

<a href={resolve('/fellowship/[slug]', { slug: character._id })} class="fellowship-link">
	<p>{character.name}</p>
</a>

<style>
	.fellowship-link {
		background-color: rgba(255, 215, 0, 0.25);
		display: flex;
		margin: 0.4rem;
		text-align: center;
		justify-content: center;
		border-radius: 50%;
		color: var(--color-text-1);
		border: 0.25rem solid rgba(255, 215, 0, 0.8);
		padding: 0.25rem;
	}

	.fellowship-link > p {
		width: 6rem;
		height: 3.5rem;
		padding-top: 0.5rem;
	}

	@media (max-width: 640px) {
		.fellowship-link {
			margin: 0.25rem;
		}

		.fellowship-link > p {
			width: 5.5rem;
			font-size: 0.9rem;
		}
	}
</style>
