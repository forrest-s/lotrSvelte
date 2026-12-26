<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import mapWindow from '#lib/images/map-window.webp';
	import { PLACES } from '#lib/places.js';
	import { countRaces, firstLetters, matches, raceClass } from '#lib/books.js';
	import Book from '#lib/components/Book.svelte';
	import Candle from '#lib/components/Candle.svelte';
	import MapDialog from '#lib/components/MapDialog.svelte';
	import { loadMap } from '#lib/components/Atlas.svelte';
	import SearchSlip from '#lib/components/SearchSlip.svelte';

	let { data } = $props();

	const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

	let query = $state('');
	let letter = $state('');
	let races = $state([]);
	let place = $state('');
	let asList = $state(false);
	let map, shelves;

	const filtering = $derived(Boolean(query.trim() || letter || races.length || place));
	const filters = $derived({ query, letter, races, place });
	const found = $derived(data.books.filter((book) => matches(book, filters)));

	// What each filter would still find, so that dead ends can be switched off.
	const raceCounts = $derived(countRaces(data.books, filters));
	const letters = $derived(firstLetters(data.books, filters));

	// The page is prerendered, so the address can only be read in the browser.
	onMount(() => {
		query = page.url.searchParams.get('q') ?? '';
		const wanted = page.url.searchParams.get('place');
		if (Object.hasOwn(PLACES, wanted)) place = wanted;
	});

	// Keeps the filters when returning from a book with the back button.
	export const snapshot = {
		capture: () => ({ query, letter, races, place, asList }),
		restore: (saved) => ({ query, letter, races, place, asList } = saved)
	};

	function clearFilters() {
		query = '';
		letter = '';
		races = [];
		place = '';
	}

	/** Shows everyone from a homeland that was picked on the map. */
	function visit(homeland) {
		clearFilters();
		place = homeland;
		shelves.scrollIntoView();
	}

	function toggleRace(race) {
		races = races.includes(race) ? races.filter((other) => other !== race) : [...races, race];
	}
</script>

<svelte:head>
	<title>The Library of Middle-earth</title>
	<meta
		name="description"
		content="Browse every character of The Lord of the Rings as a book on a shelf."
	/>
</svelte:head>

<div class="study">
	<header>
		<button type="button" class="window" onclick={() => map.open()} onpointerenter={loadMap}>
			<img src={mapWindow} alt="" width="280" height="280" />
			<span class="tag">Open the map</span>
		</button>
		<h1>The Library <span>of</span> Middle-earth</h1>
		<div class="search">
			<SearchSlip bind:value={query} onsubmit={(event) => event.preventDefault()} />
		</div>
		<div class="races" role="group" aria-label="Filter by race">
			{#each raceCounts as { race, count, total } (race)}
				<button
					type="button"
					class={['tag', raceClass([race])]}
					aria-pressed={races.includes(race)}
					disabled={!count && !races.includes(race)}
					onclick={() => toggleRace(race)}
				>
					<i></i>{race}
					<span style:min-width="{String(total).length}ch">{count}</span>
				</button>
			{/each}
		</div>
	</header>

	<main>
		{#if !filtering}
			<section aria-labelledby="fellowship">
				<ul class="fellowship">
					{#each data.fellowship as book (book._id)}
						<li><Book {book} /></li>
					{/each}
				</ul>
				<div class="candle"><Candle /></div>
				<h2 class="board" id="fellowship">The Fellowship of the Ring</h2>
			</section>
		{/if}

		<section aria-labelledby="all" bind:this={shelves}>
			<div class="board tools">
				<h2 id="all" aria-live="polite">
					{#if filtering}
						{found.length} {found.length === 1 ? 'book' : 'books'} found
					{:else}
						All {data.books.length} books
					{/if}
				</h2>
				<div class="actions">
					{#if place}
						<button type="button" class="tag" onclick={() => (place = '')}>
							<span class="visually-hidden">Stop showing only</span>
							{PLACES[place].name}
							<span aria-hidden="true">×</span>
						</button>
					{/if}
					{#if filtering}
						<button type="button" class="tag" onclick={clearFilters}>Clear filters</button>
					{/if}
					<button type="button" class="tag" onclick={() => (asList = !asList)}>
						{asList ? 'View as shelves' : 'View as list'}
					</button>
				</div>
				<div class="letters" role="group" aria-label="Filter by first letter">
					{#each alphabet as option (option)}
						<button
							type="button"
							aria-pressed={letter === option}
							disabled={!letters.has(option) && letter !== option}
							onclick={() => (letter = letter === option ? '' : option)}
						>
							{option}
						</button>
					{/each}
				</div>
			</div>

			{#if !found.length}
				<p class="empty parchment">
					No book matches. Check the spelling, or clear the filters to see every book.
				</p>
			{:else if asList}
				<ul class="list parchment">
					{#each found as book (book._id)}
						<li>
							<a href={resolve('/characters/[slug]', { slug: book._id })}>{book.name}</a>
						</li>
					{/each}
				</ul>
			{:else}
				<ul class="shelves">
					{#each found as book (book._id)}
						<li><Book {book} /></li>
					{/each}
				</ul>
			{/if}
		</section>
	</main>
</div>

<MapDialog books={data.books} onchoose={visit} bind:this={map} />

<style>
	.study {
		display: grid;
		grid-template-columns: 27rem minmax(0, 1fr);
	}

	header {
		position: sticky;
		top: 0;
		align-self: start;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.75rem, 2.4vh, 1.5rem);
		max-height: 100vh;
		overflow-y: auto;
		padding: clamp(0.75rem, 3vh, 2rem) 1.25rem;
	}

	.window {
		position: relative;
		flex: none;
		padding: 0 0 0.75rem;
		border: 0;
		background: none;
	}

	.window:hover img {
		filter: brightness(1.12);
	}

	/* A plate on the bottom of the frame. */
	.window .tag {
		position: absolute;
		bottom: 0;
		left: 50%;
		translate: -50%;
		white-space: nowrap;
	}

	img {
		display: block;
		width: clamp(8rem, 32vh, 18.5rem);
		height: auto;
		flex: none;
		padding: 0.3rem;
		border: clamp(0.8rem, 2.4vh, 1.4rem) solid transparent;
		border-radius: 50%;
		/* Parchment behind the map, held in a round oak frame like a hobbit's window. */
		background:
			radial-gradient(closest-side, transparent 60%, rgb(60 30 5 / 70%)) padding-box,
			url('../lib/textures/parchment.webp') padding-box,
			url('../lib/textures/oak-across.webp') border-box;
		box-shadow:
			0 0.6rem 1.5rem #000,
			inset 0 0 0 4px var(--brass);
	}

	h1 {
		font: 400 clamp(2rem, 6vh, 3rem) / 1.12 var(--title);
		text-align: center;
		text-shadow: 0 2px 2px #000;
		white-space: nowrap;
	}

	h1 span {
		display: block;
	}

	.search {
		width: 100%;
	}

	.races {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}

	.races i {
		width: 1.25rem;
		height: 1.25rem;
		background: var(--emblem) center / contain no-repeat;
	}

	/* Keeps the buttons in place while the numbers change. */
	.races span {
		text-align: left;
	}

	.races .tag,
	.letters button {
		transition: opacity 0.15s;
	}

	.races .tag:disabled,
	.letters button:disabled {
		opacity: 0.35;
		filter: none;
		cursor: default;
	}

	[aria-pressed='true'].tag {
		outline: 3px solid #ffe9ad;
		outline-offset: 1px;
	}

	main {
		--shelf: 215px;
		container-type: inline-size;
		position: relative;
		min-height: 100vh;
		overflow: hidden;
		border-left: 1.75rem solid transparent;
		background:
			linear-gradient(#1d1008, #1d1008) padding-box,
			linear-gradient(90deg, rgb(255 220 150 / 18%), transparent 1rem, rgb(0 0 0 / 50%) 1.75rem)
				border-box,
			#3f2814;
		box-shadow: inset 1.5rem 0 2rem rgb(0 0 0 / 60%);
	}

	section {
		position: relative;
	}

	.board {
		position: relative;
		background:
			linear-gradient(rgb(255 220 150 / 30%), transparent 0.4rem, rgb(0 0 0 / 40%)),
			url('../lib/textures/oak-across.webp');
		box-shadow: 0 0.6rem 1rem rgb(0 0 0 / 70%);
		text-shadow: 0 2px 2px #000;
	}

	h2 {
		font: 400 1.5rem/1.2 var(--title);
	}

	h2.board {
		padding: 0.6rem 1rem;
		text-align: center;
	}

	.candle {
		position: absolute;
		right: 1.5rem;
		bottom: 2.9rem;
	}

	.tools {
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		margin-top: 2.5rem;
		padding: 0.6rem 1rem;
	}

	section:first-child .tools {
		margin-top: 0;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.letters {
		display: grid;
		grid-template-columns: repeat(26, minmax(0, 1fr));
		width: 100%;
	}

	.letters button {
		min-height: 2.5rem;
		padding: 0;
		border: 0;
		border-radius: 3px;
		background: none;
		text-shadow: inherit;
	}

	.letters button:hover:enabled {
		background: rgb(0 0 0 / 30%);
	}

	.letters [aria-pressed='true'] {
		background: var(--gilt);
		color: var(--ink);
		text-shadow: none;
	}

	/* Every row is the same height, so one repeating background draws all the boards. */
	.shelves,
	.fellowship {
		--board: 1.5rem;
		--gap: 1.75rem;
		--row: calc(var(--shelf) + var(--board) + var(--gap));
		padding: 0 1rem;
		background:
			linear-gradient(
					rgb(0 0 0 / 55%),
					transparent 2.5rem,
					transparent calc(var(--shelf) + var(--gap)),
					rgb(255 220 150 / 32%) calc(var(--shelf) + var(--gap)),
					transparent calc(var(--shelf) + var(--gap) + 0.4rem),
					rgb(0 0 0 / 50%)
				)
				0 0 / 100% var(--row),
			linear-gradient(#1d1008 calc(var(--shelf) + var(--gap)), transparent 0) 0 0 / 100% var(--row),
			url('../lib/textures/oak-across.webp');
	}

	.shelves {
		display: flex;
		flex-wrap: wrap;
	}

	.shelves li,
	.fellowship li {
		display: flex;
		align-items: flex-end;
		height: var(--row);
		padding: 0 1px var(--board) 0;
	}

	/* The nine share one shelf if it is wide enough. Their last board carries the title. */
	.fellowship {
		display: grid;
		grid-template-columns: repeat(3, minmax(min-content, 7.5rem));
		justify-content: center;
		margin-bottom: calc(-1 * var(--board));
	}

	.fellowship :global(.book) {
		width: 100%;
		margin: 0;
	}

	.fellowship :global(.leaning:not(:hover, :focus-visible)) {
		transform: none;
	}

	/* With five to a shelf, the candle takes the empty tenth place. */
	@container (min-width: 520px) {
		.fellowship {
			grid-template-columns: repeat(5, minmax(min-content, 7.5rem));
		}
	}

	@container (min-width: 860px) {
		.fellowship {
			grid-template-columns: repeat(9, minmax(min-content, 7.5rem));
			padding-right: 7rem;
		}
	}

	.list {
		columns: 15rem;
		padding: 1.5rem;
	}

	.list a {
		display: block;
		padding: 0.35rem 0;
		break-inside: avoid;
	}

	.empty {
		margin: 2rem;
		padding: 1.5rem;
	}

	@media (max-width: 1024px) {
		.study {
			grid-template-columns: minmax(0, 1fr);
		}

		header {
			position: static;
			max-height: none;
			display: grid;
			grid-template-columns: 13rem minmax(0, 1fr);
			gap: 1rem 1.5rem;
			padding: 1.5rem;
		}

		.window {
			grid-row: span 2;
		}

		img {
			width: 13rem;
		}

		.races {
			grid-column: 1 / -1;
		}

		main {
			border-left: 0;
			box-shadow: none;
		}
	}

	@media (max-width: 640px) {
		header {
			display: flex;
			gap: 0.9rem;
			padding: 1.25rem 0.75rem;
		}

		img,
		.candle {
			display: none;
		}

		.window {
			padding: 0;
		}

		.window .tag {
			position: static;
			translate: none;
		}

		h1 {
			font-size: clamp(1.9rem, 10vw, 2.6rem);
		}

		.races {
			gap: 0.4rem;
		}

		.races .tag {
			padding: 0.25rem 0.6rem;
			font-size: 1.1rem;
		}

		main {
			--shelf: 195px;
		}

		.tools {
			margin-top: 1.5rem;
			padding: 0.6rem 0.5rem;
		}

		.letters {
			grid-template-columns: repeat(9, minmax(0, 1fr));
		}

		.shelves,
		.fellowship {
			padding: 0 0.5rem;
		}
	}
</style>
