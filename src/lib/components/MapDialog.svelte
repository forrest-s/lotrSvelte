<script>
	import { tick } from 'svelte';
	import { PLACES } from '../places.js';
	import Atlas from './Atlas.svelte';

	let { books, onchoose } = $props();

	const homelands = $derived(
		Object.entries(PLACES)
			.map(([id, place]) => {
				const count = books.filter((book) => book.place === id).length;
				return { ...place, id, count, label: `${count} ${count === 1 ? 'book' : 'books'}` };
			})
			.filter(({ count }) => count)
			.sort((a, b) => a.name.replace('The ', '').localeCompare(b.name.replace('The ', ''), 'en'))
	);

	let dialog, atlas;
	let closer = $state(false);
	// The homeland being pointed at, on the map or in the list.
	let pointed = $state();
	let touching = false;

	/** Only a mouse can point without pressing. */
	function point({ pointerType }, id) {
		if (pointerType === 'mouse') pointed = id;
	}

	/** On a touch screen, the first tap says what a marker is and the second one picks it. */
	async function press({ currentTarget }, id) {
		if (!touching || pointed === id) return choose(id);
		pointed = id;
		await tick();
		atlas.reveal(currentTarget.querySelector('span'));
	}

	export function open() {
		closer = false;
		pointed = undefined;
		dialog.showModal();
	}

	function choose(id) {
		dialog.close();
		onchoose(id);
	}
</script>

<dialog class="parchment" aria-labelledby="map-title" closedby="any" bind:this={dialog}>
	<div class="head">
		<h2 id="map-title">Middle-earth</h2>
		<button type="button" onclick={() => atlas.magnify()}>
			{closer ? 'Whole map' : 'Look closer'}
		</button>
		<button type="button" onclick={() => dialog.close()}>Close</button>
	</div>

	<div class="frame">
		<Atlas bind:closer bind:this={atlas}>
			<!-- The list below holds the same places for keyboards and screen readers. -->
			{#each homelands as { id, name, label, x, y } (id)}
				<button
					type="button"
					class={['place', { closer, pointed: pointed === id }]}
					data-marker
					aria-hidden="true"
					tabindex="-1"
					style:left="{x * 100}%"
					style:top="{y * 100}%"
					onclick={(event) => press(event, id)}
					onpointerdown={({ pointerType }) => (touching = pointerType !== 'mouse')}
					onpointerenter={(event) => point(event, id)}
					onpointerleave={(event) => point(event, undefined)}
				>
					<svg viewBox="0 0 24 24">
						<path d="M12 1l2.4 7.4L22 12l-7.6 3.6L12 23l-2.4-7.4L2 12l7.6-3.6z" />
					</svg>
					<span class={{ under: y < 0.2 }}>{name}, {label}</span>
				</button>
			{/each}
		</Atlas>
	</div>

	<ul>
		{#each homelands as { id, name, label, count } (id)}
			<li>
				<button
					type="button"
					class={{ pointed: pointed === id }}
					aria-label="{name}, {label}"
					onclick={() => choose(id)}
					onpointerenter={(event) => point(event, id)}
					onpointerleave={(event) => point(event, undefined)}
					onfocus={() => (pointed = id)}
					onblur={() => (pointed = undefined)}
				>
					{name} <i>{count}</i>
				</button>
			</li>
		{/each}
	</ul>
</dialog>

<style>
	:global(html:has(dialog[open])) {
		overflow: hidden;
	}

	dialog {
		width: min(78rem, 100vw - 2rem);
		height: min(56rem, 100dvh - 2rem);
		max-width: none;
		max-height: none;
		padding: 0.75rem;
		border: 0.75rem solid transparent;
		border-image: url('../textures/oak-across.webp') 40;
		box-shadow: 0 1rem 3rem #000;
	}

	dialog[open] {
		display: grid;
		grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) 15rem;
		gap: 0 1rem;
	}

	dialog::backdrop {
		background: rgb(15 8 3 / 75%);
	}

	.head {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding-left: 0.75rem;
	}

	h2 {
		flex: 1;
		color: var(--rubric);
		font: 400 1.7rem/1.2 var(--title);
	}

	.head button {
		min-height: 2.75rem;
		padding: 0 0.75rem;
		border: 0;
		background: none;
		color: var(--rubric);
		font-style: italic;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.frame {
		position: relative;
		min-height: 0;
	}

	.place {
		position: absolute;
		translate: -50% -50%;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border: 0;
		background: none;
	}

	/* Magnified, there is room for markers that are easy to tap. */
	.place.closer {
		width: 2.75rem;
		height: 2.75rem;
	}

	.place svg {
		display: block;
		width: 1.25rem;
		margin: auto;
		fill: #b3200f;
		stroke: #e6d3a3;
	}

	.place.pointed {
		z-index: 1;
	}

	.place.pointed svg {
		scale: 1.5;
	}

	.place span {
		position: absolute;
		bottom: 100%;
		left: 50%;
		translate: -50%;
		display: none;
		padding: 0.2rem 0.6rem;
		border: 1px solid #4d3413;
		background: #e6d3a3;
		color: var(--ink);
		font-size: 1.1rem;
		white-space: nowrap;
		pointer-events: none;
	}

	/* Without a mouse, the name can be tapped as well as the marker. */
	@media (hover: none) {
		.place span {
			pointer-events: auto;
		}
	}

	.place .under {
		top: 100%;
		bottom: auto;
	}

	.place.pointed span {
		display: block;
	}

	ul {
		overflow-y: auto;
		align-self: center;
		max-height: 100%;
	}

	li button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		width: 100%;
		min-height: 2.2rem;
		padding: 0 0.6rem;
		border: 0;
		background: none;
		text-align: left;
		line-height: 1.1;
	}

	li button.pointed {
		background: rgb(96 54 14 / 22%);
	}

	li button:focus-visible {
		outline-offset: -3px;
	}

	li i {
		color: var(--rubric);
	}

	@media (max-width: 860px) {
		dialog {
			width: calc(100vw - 1rem);
			height: calc(100dvh - 1rem);
			padding: 0.25rem;
		}

		dialog[open] {
			grid-template: auto min(75vw, 50dvh) minmax(0, 1fr) / minmax(0, 1fr);
		}

		h2 {
			font-size: 1.3rem;
		}

		.head {
			gap: 0;
		}

		ul {
			align-self: stretch;
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-content: start;
			gap: 0 0.25rem;
			padding: 0.5rem 0.25rem;
		}

		li button {
			min-height: 2.75rem;
		}
	}

	/* Too close together to tap, so a tap on the whole map magnifies it instead. */
	@media (max-width: 860px), (hover: none) {
		.place:not(.closer) {
			pointer-events: none;
		}
	}
</style>
