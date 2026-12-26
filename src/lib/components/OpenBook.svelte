<script>
	import { onMount, tick, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { raceClass } from '#lib/books.js';
	import { turnPages } from '#lib/page-turn.js';
	import { PLACES } from '#lib/places.js';
	import Atlas, { loadMap } from './Atlas.svelte';

	let { data } = $props();

	const maps = import.meta.glob('../images/maps/*.webp', {
		eager: true,
		query: '?url',
		import: 'default'
	});
	const map = $derived(maps[`../images/maps/${data.place}.webp`]);

	let main, spread, atlas, land, mapButton, quotes, text, contents;

	// What the book is open at: undefined for the first pages, 'map' for the large map,
	// or the number of a quote page, counted from 0.
	let shown = $state();
	// Whether the large map is magnified, to be moved around.
	let closer = $state(false);
	// How the browser has laid the quotes out: pages side by side, pages in all, the
	// page each film starts on, and the distance between two spreads.
	let layout = $state({ columns: 2, total: 0, chapters: [], stride: 0 });

	const reading = $derived(typeof shown === 'number');
	const quotePage = $derived(reading ? shown : 0);
	const left = $derived(Math.floor(quotePage / layout.columns) * layout.columns);
	const right = $derived(Math.min(left + layout.columns, layout.total) - 1);
	const film = $derived(filmAt(quotePage));

	// The films that start on other pages, in order: one link for each side.
	const otherFilms = $derived(
		data.films
			.map(({ title }, index) => ({ title, index, start: layout.chapters[index] }))
			.filter(({ index, start }) => index !== film && (start < left || start > right))
	);

	function filmAt(number) {
		return layout.chapters.findLastIndex((start) => start <= number);
	}

	let firstLine;
	let pageLists = [];
	let pageWidth = 0;
	let endTurn;
	let measuredSize = '';

	/** The pages that a line, or the title of a film, starts and ends on. */
	function pagesOf(element) {
		const step = layout.stride / layout.columns;
		const origin = text.getBoundingClientRect().left;
		const rects = [...element.getClientRects()].map((rect) =>
			Math.round((rect.left - origin) / step)
		);
		return [rects[0], rects.at(-1)];
	}

	const textSize = () => `${text.clientWidth} x ${text.clientHeight}`;

	function measure() {
		measuredSize = textSize();
		const { columnCount, columnGap } = getComputedStyle(text);
		layout.columns = Number(columnCount);
		layout.stride = text.getBoundingClientRect().width + parseFloat(columnGap);
		pageWidth = layout.stride / layout.columns - parseFloat(columnGap);
		layout.chapters = [...text.querySelectorAll('h2')].map((title) => pagesOf(title)[0]);
		layout.total = pagesOf(text.querySelector('ul:last-child > li:last-child'))[1] + 1;
		pageLists = listPages();
	}

	/**
	 * Lists what is on each page, so that a turning page needs only its own lines. A line
	 * that runs over several pages says where its part on each page begins and ends.
	 */
	function listPages() {
		const height = parseFloat(getComputedStyle(text).lineHeight);
		const origin = text.getBoundingClientRect().left;
		const step = layout.stride / layout.columns;
		const list = Array.from({ length: layout.total }, () => []);

		for (const element of text.querySelectorAll('h2, li')) {
			const [start, end] = pagesOf(element);
			if (start === end) {
				list[start].push({ element, from: 0 });
				continue;
			}

			const range = document.createRange();
			range.selectNodeContents(element);
			const rows = [...range.getClientRects()].map(({ left, top }) => ({
				number: Math.floor((left - origin) / step),
				top
			}));
			let from = 0;
			for (let number = start; number <= end; number++) {
				const tops = rows.filter((row) => row.number === number).map((row) => row.top);
				const to = from + new Set(tops).size * height;
				list[number].push({ element, from, to: number < end ? to : undefined });
				from = to;
			}
		}
		return list;
	}

	/** Remembers the first line in view, to find it again if the layout changes. */
	function markPlace() {
		firstLine = [...text.querySelectorAll('li')].find((line) => pagesOf(line)[1] >= left);
	}

	/** Where the book is open, counted in spreads. The first pages are -1. */
	function position() {
		if (shown === undefined) return -1;
		return reading ? left / layout.columns + (map ? 1 : 0) : 0;
	}

	/** Turns a copy of the open book to another spread. */
	function copyAt(copy, number) {
		copy = copy.cloneNode(true);
		copy.querySelectorAll('.first').forEach((page) => page.remove());
		if (map && number === 0) {
			copy.querySelector('.quotes')?.remove();
			copy.querySelector('.atlas').hidden = false;
			Object.assign(copy.querySelector('.sheet img'), { loading: 'eager', decoding: 'sync' });
			return copy;
		}
		copy.querySelector('.atlas')?.remove();
		copy.querySelector('.quotes').hidden = false;

		const start = (number - (map ? 1 : 0)) * layout.columns;
		const end = Math.min(start + layout.columns, layout.total) - 1;
		const step = layout.stride / layout.columns;
		const sheet = copy.querySelector('.text');
		sheet.replaceWith(
			...pageLists.slice(start, end + 1).map((lines, i) => {
				const column = sheet.cloneNode();
				column.style.cssText = `position:absolute;top:0;left:${i * step}px;width:${pageWidth}px;columns:auto;list-style:none`;
				for (const { element, from, to } of lines) {
					const line = element.cloneNode(true);
					if (from) line.style.marginTop = `${-from}px`;
					if (to) line.style.cssText += `max-height:${to}px;overflow:hidden`;
					column.append(line);
				}
				return column;
			})
		);
		copy.querySelector('.title').textContent = data.films[filmAt(end)].title;
		copy.querySelectorAll('.number').forEach((label, i) => {
			label.textContent = start + i <= end ? `${start + i + 1} of ${layout.total}` : '';
		});
		return copy;
	}

	async function show(wanted, animate) {
		if (wanted === shown) return;
		endTurn?.();

		const single = matchMedia('(max-width: 860px)').matches;
		const opening = shown === undefined;
		const closing = wanted === undefined;
		const from = position();
		const wasReading = reading;
		const lastFilm = film;
		// On small screens the first pages are longer than the quote pages, so they just swap.
		const turning =
			animate &&
			!(single && (opening || closing)) &&
			!matchMedia('(prefers-reduced-motion: reduce)').matches;
		const before = turning && spread.cloneNode(true);
		if (before && closer) {
			// Copies are not scrolled, so move the map by as much as the reader has.
			const { x, y } = land.position();
			before.querySelector('.sheet').style.margin = `${-y}px 0 0 ${-x}px`;
		}
		closer = false;

		shown = wanted;
		await tick();
		if (closing) {
			const link = wasReading ? contents.querySelectorAll('a')[lastFilm] : mapButton;
			link?.focus({ preventScroll: true });
		} else if (reading) {
			if (!wasReading) {
				measure();
				quotes.focus({ preventScroll: true });
			}
			shown = Math.max(0, Math.min(wanted, layout.total - 1));
			markPlace();
			await tick();
		} else {
			atlas.focus({ preventScroll: true });
		}
		if (single && (opening || closing)) main.scrollIntoView();

		const to = position();
		if (!turning || from === to) return;
		const after = spread.cloneNode(true);
		const copyOf = (number) => {
			if (number === -1) return opening ? before : after;
			return copyAt(number === from || closing ? before : after, number);
		};
		endTurn = turnPages(spread, { from, to, single, copyOf });
	}

	/** Leaving the first pages adds a step to the history, so the back button returns there. */
	function open(view) {
		goto(resolve('/characters/[slug]', { slug: data.id }), {
			shallow: true,
			replace: shown !== undefined,
			state: { view }
		});
	}

	async function openMap() {
		const start = shown;
		await Promise.race([loadMap(), new Promise((resolve) => setTimeout(resolve, 1500))]);
		if (shown === start) open('map');
	}

	function openChapter(event, index) {
		event.preventDefault();
		if (reading) {
			// The link that was clicked is about to change to another film.
			quotes.focus({ preventScroll: true });
			open(layout.chapters[index]);
			return;
		}

		// The pages can only be counted while the quotes are laid out.
		spread.classList.add('away');
		quotes.hidden = false;
		measure();
		quotes.hidden = true;
		spread.classList.toggle('away', shown !== undefined);
		open(layout.chapters[index]);
	}

	function turn(direction) {
		if (reading) {
			const next = left + direction * layout.columns;
			if (next >= layout.total) return;
			if (next >= 0) open(next);
			else if (map) openMap();
			else history.back();
		} else if (direction < 0) {
			if (shown === 'map') history.back();
		} else if (map && shown === undefined) {
			openMap();
		} else if (data.films.length) {
			open(0);
		}
	}

	function onkeydown(event) {
		const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
		const arrow = arrows[event.key];
		if (!arrow || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.target.closest?.('input, nav')) return;
		const [x, y] = arrow;
		if (closer) land.move(x * 120, y * 120);
		else if (x) turn(x);
		else return;
		event.preventDefault();
	}

	let touch;

	function ontouchstart({ touches }) {
		touch = touches.length === 1 ? touches[0] : undefined;
	}

	function ontouchend({ changedTouches }) {
		if (!touch) return;
		const x = changedTouches[0].clientX - touch.clientX;
		const y = changedTouches[0].clientY - touch.clientY;
		touch = undefined;
		if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 2) turn(x < 0 ? 1 : -1);
	}

	/** Searching within the page can scroll the text sideways, so turn there instead. */
	function onscroll({ currentTarget }) {
		const spreads = Math.round(currentTarget.scrollLeft / layout.stride);
		currentTarget.scrollLeft = 0;
		if (spreads) open(left + spreads * layout.columns);
	}

	let mounted = false;
	$effect(() => {
		const { view } = page.state;
		untrack(() => show(view, mounted));
		mounted = true;
	});

	onMount(() => {
		if (!text) return;
		const observer = new ResizeObserver(() => {
			// This also runs when the quotes appear, which must not cut the page turn short.
			if (!reading || !firstLine || textSize() === measuredSize) return;
			endTurn?.();
			measure();
			shown = pagesOf(firstLine)[0];
		});
		observer.observe(text);
		return () => observer.disconnect();
	});
</script>

<svelte:window {onkeydown} />

<svelte:head>
	<noscript>
		<style>
			[data-quotes] {
				display: block !important;
				position: static !important;
				grid-column: 1 / -1;
			}

			[data-quotes] * {
				position: static !important;
				height: auto !important;
			}

			[data-quotes] :is(.head, .foot, .page) {
				display: none !important;
			}

			[data-quotes] .window {
				padding: 2rem;
				background: #e6d3a3;
			}
		</style>
	</noscript>
</svelte:head>

{#snippet filmLink(other)}
	<span class="film">
		{#if other}
			<a href="#film-{other.index}" onclick={(event) => openChapter(event, other.index)}>
				{other.title}
			</a>
		{/if}
	</span>
{/snippet}

{#snippet star({ x, y })}
	<svg
		class="star"
		data-marker
		viewBox="0 0 24 24"
		aria-hidden="true"
		style:left="{x * 100}%"
		style:top="{y * 100}%"
	>
		<path d="M12 1l2.4 7.4L22 12l-7.6 3.6L12 23l-2.4-7.4L2 12l7.6-3.6z" />
	</svg>
{/snippet}

<main class={raceClass(data.races)} bind:this={main}>
	<div class={['spread', { away: shown !== undefined, mapped: map }]} bind:this={spread}>
		<div class="page parchment facts first">
			<h1>
				<span class="visually-hidden">{data.name}</span>
				<span class="initial" aria-hidden="true"><b>{data.name[0]}</b></span>
				<span aria-hidden="true">{data.name.slice(1)}</span>
			</h1>
			{#if data.facts.length}
				<dl>
					{#each data.facts as { label, value } (label)}
						<dt>{label}</dt>
						<dd>{value}</dd>
					{/each}
				</dl>
			{:else}
				<p class="unwritten">Nothing more is written here about {data.name}.</p>
			{/if}
		</div>

		<div class="page parchment first">
			{#if map}
				<figure>
					<button
						type="button"
						class="map"
						aria-label="Open the large map"
						onclick={openMap}
						onpointerenter={loadMap}
						bind:this={mapButton}
					>
						<img src={map} alt="" width="488" height="262" />
						{@render star({ x: 0.5, y: 0.5 })}
					</button>
					<figcaption>
						<a href={resolve(`/?place=${data.place}`)} title="See everyone from here">
							{PLACES[data.place].caption}
						</a>
					</figcaption>
				</figure>
			{/if}

			{#if data.films.length}
				<h2>Spoken in the films</h2>
				<ol bind:this={contents}>
					{#each data.films as film, i (film.title)}
						<li>
							<a href="#film-{i}" onclick={(event) => openChapter(event, i)}>
								<span>{film.title}</span>
								<i>{film.lines.length} {film.lines.length === 1 ? 'line' : 'lines'}</i>
							</a>
						</li>
					{/each}
				</ol>
			{:else if !map}
				<div class="emblem" aria-hidden="true"></div>
			{/if}

			{#if data.wikiUrl}
				<p class="wiki">
					<a href={data.wikiUrl} target="_blank" rel="external noreferrer">
						Read more about {data.name} on the wiki
					</a>
				</p>
			{/if}
		</div>

		{#if map}
			<section
				class="view atlas"
				aria-label="Map of Middle-earth"
				tabindex="-1"
				hidden={shown !== 'map'}
				bind:this={atlas}
			>
				<div class="page parchment left"></div>
				<div class="page parchment right"></div>

				<Atlas home={PLACES[data.place]} bind:closer bind:this={land}>
					{@render star(PLACES[data.place])}
				</Atlas>

				<div class="head">
					<button type="button" onclick={() => history.back()}>Contents</button>
					<div class="legend">
						<span class="caption">{PLACES[data.place].caption}</span>
						<button type="button" onclick={() => land.magnify()}>
							{closer ? 'Whole map' : 'Look closer'}
						</button>
					</div>
				</div>
				<div class="foot">
					<button type="button" onclick={() => turn(-1)}>Previous</button>
					{#if data.films.length}
						<button type="button" onclick={() => turn(1)}>Next</button>
					{/if}
				</div>
			</section>
		{/if}

		{#if data.films.length}
			<section
				class={['view quotes', { several: data.films.length > 1 }]}
				data-quotes
				aria-label="Film quotes"
				tabindex="-1"
				hidden={!reading}
				bind:this={quotes}
				{ontouchstart}
				{ontouchend}
			>
				<div class="page parchment left"></div>
				<div class="page parchment right"></div>

				<div class="head">
					<button type="button" onclick={() => history.back()}>Contents</button>
					<span class="title">
						{layout.chapters.includes(right) ? '' : data.films[filmAt(right)]?.title}
					</span>
				</div>

				<div class="window" {onscroll}>
					<div
						class="text"
						bind:this={text}
						style:transform="translateX({(-left / layout.columns) * layout.stride}px)"
					>
						{#each data.films as { title, lines }, i (title)}
							<h2 id="film-{i}">{title}</h2>
							<ul>
								{#each lines as line, n (n)}
									<li>{line}</li>
								{/each}
							</ul>
						{/each}
					</div>
				</div>

				<div class="foot">
					<div class="side">
						<button type="button" onclick={() => turn(-1)}>Previous</button>
						<span class="number" aria-hidden="true">{left + 1} of {layout.total}</span>
						{@render filmLink(otherFilms[0])}
					</div>
					<div class="side">
						{@render filmLink(otherFilms[1])}
						<span class="number second" aria-hidden="true">
							{right > left ? `${right + 1} of ${layout.total}` : ''}
						</span>
						<button type="button" disabled={right + 1 >= layout.total} onclick={() => turn(1)}>
							Next
						</button>
					</div>
				</div>
				<p class="visually-hidden" aria-live="polite">
					{reading ? `Page ${left + 1} of ${layout.total}` : ''}
				</p>
			</section>
		{/if}
	</div>
</main>

<style>
	main {
		position: relative;
		display: grid;
		width: min(74rem, 100% - 3rem);
		min-height: 34rem;
		margin: 0 auto auto;
		padding: 0.75rem;
		border: 2px solid var(--brass);
		border-radius: 0.75rem;
		background: url('../textures/leather.webp'), var(--dye);
		box-shadow: 0 1.25rem 2rem rgb(0 0 0 / 75%);
	}

	.spread {
		position: relative;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	/* The map and the quotes lie over the first pages, so the book keeps its size. */
	.away .first {
		visibility: hidden;
	}

	.view {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		outline: none;
		color: var(--ink);
		touch-action: pan-y;
	}

	.view[hidden] {
		display: none;
	}

	/* Leaves room for a map that can be made out. */
	.mapped {
		min-height: 40rem;
	}

	.atlas {
		touch-action: auto;
	}

	.legend {
		display: flex;
		flex-direction: column;
		align-items: end;
		gap: 0.5rem;
		max-width: 9.25rem;
	}

	/* Slips of parchment keep the words readable over the map. */
	.atlas :is(button, .caption) {
		padding: 0 0.75rem;
		border: 1px solid #4d3413;
		background: #e6d3a3;
	}

	.atlas .caption {
		padding: 0.4rem 0.5rem;
		font-size: 1.1rem;
		white-space: normal;
		text-wrap: balance;
		text-align: center;
		line-height: 1.2;
	}

	.atlas .head {
		align-items: start;
		top: 1.5rem;
	}

	.atlas .foot {
		bottom: 1.5rem;
	}

	.window {
		position: absolute;
		inset: 3.5rem 3.5rem 3.75rem;
		overflow: hidden;
	}

	/* The browser flows the text into page-sized columns, and turning moves them along. */
	.text {
		height: 100%;
		columns: 2;
		column-gap: 7rem;
		column-fill: auto;
		line-height: 1.3;
	}

	.text ul:not(:last-child) {
		break-after: column;
	}

	.text h2 {
		margin-bottom: 0.75rem;
		text-align: center;
		text-wrap: balance;
		line-height: 1.15;
	}

	.text li {
		padding: 0 0 0.45rem 1.25rem;
		text-indent: -1.25rem;
		overflow-wrap: anywhere;
	}

	.head,
	.foot {
		position: absolute;
		inset: 0.5rem 1.5rem auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-style: italic;
	}

	.head {
		gap: 1rem;
		white-space: nowrap;
	}

	.head span {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.foot {
		inset: auto 1.5rem 0.5rem;
		gap: 3.5rem;
	}

	.side {
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-width: 0;
		font-style: normal;
	}

	.view button,
	.film a {
		min-height: 2.75rem;
		padding: 0 0.5rem;
		border: 0;
		background: none;
		color: var(--rubric);
		font-style: italic;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.view button:disabled {
		visibility: hidden;
	}

	.side .number {
		white-space: nowrap;
	}

	.film a {
		display: flex;
		align-items: center;
		line-height: 1.1;
		text-wrap: balance;
	}

	.page {
		position: relative;
		min-width: 0;
		padding: 2.5rem 2.75rem 2rem 3.25rem;
		border-radius: 0 4px 4px 0;
		box-shadow:
			inset 5rem 0 4rem -4rem rgb(58 28 4 / 75%),
			inset 0 0 2.5rem rgb(96 54 14 / 45%);
	}

	.facts {
		padding: 2.5rem 3.25rem 2rem 6.5rem;
		border-radius: 4px 0 0 4px;
		box-shadow:
			inset -5rem 0 4rem -4rem rgb(58 28 4 / 75%),
			inset 0 0 2.5rem rgb(96 54 14 / 45%);
	}

	.facts::before {
		content: '';
		position: absolute;
		inset: 1.25rem auto 1.25rem 0.5rem;
		width: 90px;
		background: url('../images/vine.svg') repeat-y;
	}

	h1 {
		display: flex;
		align-items: center;
		gap: 1rem;
		font-size: clamp(2.2rem, 4vw, 3.2rem);
		line-height: 1.02;
		overflow-wrap: anywhere;
	}

	.initial {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.1em;
		height: 2.1em;
		border: 4px solid #b88a35;
		outline: 1px solid #dcb559;
		outline-offset: -0.75rem;
		background: radial-gradient(#365684, #1d3049);
		box-shadow: inset 0 0 0 0.4rem #7d2216;
		color: #f0cf78;
		font: 400 1em/1 var(--title);
		text-shadow: 0 2px 1px #14202f;
	}

	.initial b {
		font-size: 1.55em;
		font-weight: 400;
	}

	dl {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.6rem 1.5rem;
		margin-top: 2rem;
		font-size: 1.4rem;
	}

	.unwritten {
		margin-top: 2rem;
		font-size: 1.4rem;
		font-style: italic;
	}

	dt {
		color: var(--rubric);
		font-style: italic;
	}

	dd {
		overflow-wrap: anywhere;
	}

	figure {
		margin: 0 0 1.75rem;
	}

	.map {
		position: relative;
		display: block;
		width: 100%;
		padding: 0;
		background: none;
		cursor: zoom-in;
		border: 2px solid #4d3413;
		outline: 1px solid #4d3413;
		outline-offset: 4px;
	}

	.map img {
		display: block;
		width: 100%;
		height: auto;
		opacity: 0.88;
	}

	/* Each crop is centred on the place it shows. */
	.map:hover {
		filter: brightness(1.07);
	}

	.star {
		position: absolute;
		translate: -50% -50%;
		width: 1.6rem;
		fill: #b3200f;
		stroke: #e6d3a3;
	}

	figcaption {
		margin-top: 0.75rem;
		text-align: center;
		font-style: italic;
	}

	h2 {
		margin-bottom: 0.25rem;
		color: var(--rubric);
		font-size: 1.8rem;
	}

	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	ol a {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		padding: 0.45rem 0;
		font-size: 1.35rem;
		text-decoration: none;
	}

	/* Dots between the title and the count, as in a table of contents. */
	ol a::after {
		content: '';
		order: 1;
		flex: 1;
		border-bottom: 2px dotted #7a5a2c;
	}

	ol i {
		order: 2;
		white-space: nowrap;
		color: var(--rubric);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.emblem {
		height: 12rem;
		margin: 3rem 0;
		background: var(--emblem) center / contain no-repeat;
		/* The emblems are gilt, so darken them to look like ink on parchment. */
		filter: brightness(0.35);
	}

	.wiki {
		margin-top: 1.5rem;
		text-align: center;
	}

	@media (max-width: 860px) {
		main {
			width: calc(100% - 1.25rem);
			min-height: 0;
			padding: 0.5rem;
		}

		.spread,
		.view {
			grid-template-columns: minmax(0, 1fr);
		}

		.page,
		.facts {
			padding: 1.5rem 1.25rem;
			border-radius: 3px;
			box-shadow: inset 0 0 2rem rgb(96 54 14 / 45%);
		}

		.facts {
			padding-left: 5.25rem;
		}

		.facts::before {
			inset: 7.5rem auto 1rem 0;
			width: 72px;
			background-size: 72px auto;
		}

		h1 {
			margin-left: -4rem;
			gap: 0.75rem;
		}

		dl {
			margin-top: 1.5rem;
			gap: 0.45rem 1rem;
			font-size: 1.25rem;
		}

		.mapped {
			min-height: 0;
		}

		/* One page at a time, and no taller than the screen. */
		.away {
			min-height: 0;
			height: clamp(22rem, 82svh, 40rem);
		}

		.away .first,
		.view .right,
		.second {
			display: none;
		}

		.window {
			inset: 3.25rem 1.25rem 3.5rem;
		}

		.several .window {
			bottom: 6.5rem;
		}

		.text {
			columns: 1;
			column-gap: 2.5rem;
		}

		.head,
		.foot {
			inset-inline: 0.75rem;
		}

		/* The films get a row of their own above the page number. */
		.foot {
			flex-wrap: wrap;
			gap: 0 0.5rem;
		}

		.side {
			display: contents;
		}

		.foot :is(button, .number) {
			order: 1;
		}

		.film {
			flex: 1 1 45%;
			font-size: 1.1rem;
		}

		.side + .side .film a {
			justify-content: end;
			text-align: right;
		}
	}
</style>
