<script>
	import FellowshipLink from '#lib/components/FellowshipLink.svelte';

	let { data, children } = $props();
</script>

<svelte:head>
	<title>The Fellowship</title>
</svelte:head>

<main class="fellowship-characters">
	<article class="fellowship-links">
		{#each data.fellowship as character (character._id)}
			<FellowshipLink {character} />
		{/each}
	</article>
	{@render children()}
</main>

<style>
	main.fellowship-characters {
		display: grid;
		grid-template-rows: 35% 65%;
		grid-template-columns: 100%;
	}

	article.fellowship-links {
		display: flex;
		align-self: center;
		overflow: scroll;
	}

	@media (max-width: 1024px) {
		main.fellowship-characters {
			grid-template-rows: auto;
			align-content: start;
			gap: 1rem;
		}

		article.fellowship-links {
			flex-wrap: wrap;
			justify-content: center;
			overflow: visible;
		}
	}
</style>
