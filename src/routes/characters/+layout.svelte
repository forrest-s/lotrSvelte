<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import CharacterLink from '#lib/components/CharacterLink.svelte';

	let { children } = $props();

	const races = ['Human', 'Orc', 'Dwarf', 'Maiar', 'Ent', 'Elf', 'Hobbit', 'Uruk-hai'];
	const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

	let characters = $state.raw([]);
	let status = $state('loading');

	// Checked boxes only take effect once the form is submitted.
	let selectedRaces = $state([]);
	let activeRaces = $state.raw([]);
	let activeLetter = $state('');

	const visibleCharacters = $derived(
		characters.filter(
			({ name, race }) =>
				name.startsWith(activeLetter) && (!activeRaces.length || activeRaces.includes(race))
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
		<div>
			{#each alphabet as letter (letter)}
				<button onclick={() => filterLetter(letter)} type="button">{letter}</button>
			{/each}
		</div>
		<form onsubmit={filterRaces}>
			<!-- Checkboxes for each race -->
			{#each races as race (race)}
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
</style>
