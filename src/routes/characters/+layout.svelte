<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { RACES } from '#lib/races.js';
	import CharacterLink from '#lib/components/CharacterLink.svelte';

	let { children } = $props();

	const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

	let characters = $state.raw([]);
	let status = $state('loading');

	// Checked boxes only take effect once the form is submitted.
	let selectedRaces = $state([]);
	let activeRaces = $state.raw([]);
	let activeLetter = $state('');

	const visibleCharacters = $derived(
		characters.filter(
			({ name, races }) =>
				name.startsWith(activeLetter) &&
				(!activeRaces.length || races.some((race) => activeRaces.includes(race)))
		)
	);

	onMount(async () => {
		try {
			const response = await fetch(resolve('/characters/list.json'));
			if (!response.ok) throw new Error(`Character list returned ${response.status}`);
			characters = await response.json();
			status = 'ready';
		} catch (error) {
			console.error(error);
			status = 'error';
		}
	});

	function filterRaces(event) {
		event.preventDefault();
		activeLetter = '';
		activeRaces = [...selectedRaces];
	}

	function filterLetter(letter) {
		resetFilters();
		activeLetter = letter;
	}

	function resetFilters() {
		activeLetter = '';
		activeRaces = [];
		selectedRaces = [];
	}
</script>

<svelte:head>
	<title>All Characters</title>
</svelte:head>

<main class="all-characters">
	<header>
		<div class="letters">
			{#each alphabet as letter (letter)}
				<button onclick={() => filterLetter(letter)} type="button">{letter}</button>
			{/each}
		</div>
		<form onsubmit={filterRaces}>
			<!-- Checkboxes for each race -->
			{#each RACES as race (race)}
				<label>
					<input bind:group={selectedRaces} type="checkbox" value={race} />
					{race}
				</label>
			{/each}
			<button>Filter</button>
		</form>
		<p>
			Select a button to filter by the first names letter or select a few checkboxes and hit filter.
		</p>
		<button type="button" onclick={resetFilters}>Reset Filters</button>
	</header>

	<article class="character-links">
		{#if status === 'loading'}
			<p>Loading characters…</p>
		{:else if status === 'error'}
			<p>The character list could not be loaded. Please refresh the page.</p>
		{/if}
		{#each visibleCharacters as character (character._id)}
			<CharacterLink {character} />
		{/each}
	</article>
	{@render children()}
</main>

<style>
	main.all-characters {
		display: grid;
		grid-template-columns: 35% 65%;
		grid-template-rows: 15% auto;
	}

	article.character-links {
		display: flex;
		flex-direction: column;
		grid-area: 2/1/3/2;
		overflow-y: scroll;
	}

	header {
		grid-area: 1/1/2/3;
	}

	header p {
		margin: 0;
	}

	@media (max-width: 1024px) {
		main.all-characters {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			grid-template-rows: auto 1fr;
			gap: 0 0.5rem;
		}

		article.character-links {
			overflow-y: visible;
		}

		header {
			display: grid;
			gap: 0.5rem;
			padding: 0.4rem;
		}

		.letters {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(2.5rem, 1fr));
			gap: 0.25rem;
		}

		form {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: 0 1rem;
		}

		label {
			display: flex;
			align-items: center;
			gap: 0.25rem;
			min-height: 2.5rem;
		}

		header button {
			min-height: 2.5rem;
		}
	}

	@media (max-width: 640px) {
		/* One column, with the selected character above the filters and list. */
		main.all-characters {
			display: flex;
			flex-direction: column;
		}

		header {
			order: 1;
		}

		article.character-links {
			order: 2;
		}
	}
</style>
