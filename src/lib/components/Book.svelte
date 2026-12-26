<script>
	import { resolve } from '$app/paths';
	import { raceClass, spineFor } from '#lib/books.js';

	let { book, current = false } = $props();

	const spine = $derived(spineFor(book));
</script>

<a
	href={resolve('/characters/[slug]', { slug: book._id })}
	class={['book', raceClass(book.races), { leaning: spine.leaning, current }]}
	style:--width="{spine.width}px"
	style:--height={spine.height}
	style:--wear={spine.wear}
	aria-current={current ? 'page' : undefined}
>
	<span>{book.name}</span>
</a>

<style>
	.book {
		--tall: calc(var(--height) * var(--shelf));
		position: relative;
		display: flex;
		flex: none;
		flex-direction: column;
		width: var(--width);
		/* Wide enough for the longest word, so names never need smaller letters. */
		min-width: min-content;
		height: var(--tall);
		padding: calc(var(--tall) * 0.16) 0.25rem calc(var(--tall) * 0.15);
		border-radius: 5px 5px 1px 1px;
		background:
			linear-gradient(
				90deg,
				rgb(0 0 0 / 62%),
				rgb(0 0 0 / 8%) 18%,
				rgb(255 232 180 / 22%) 40%,
				transparent 62%,
				rgb(0 0 0 / 62%)
			),
			/* Raised bands with gilt lines above and below the name. */
			linear-gradient(
					transparent 8%,
					#c99e49 8% 8.6%,
					rgb(255 226 150 / 30%) 8.6%,
					rgb(0 0 0 / 55%) 11.4%,
					#b88d3c 11.4% 12%,
					transparent 12% 87%,
					#b88d3c 87% 87.6%,
					rgb(255 226 150 / 30%) 87.6%,
					rgb(0 0 0 / 55%) 90.4%,
					#c99e49 90.4% 91%,
					transparent 91%
				),
			url('../textures/leather.webp') var(--wear),
			var(--dye);
		box-shadow:
			inset 0 3px 3px rgb(255 230 170 / 25%),
			3px 0 6px rgb(0 0 0 / 50%);
		color: var(--gilt);
		text-decoration: none;
		transition: transform 0.18s ease-out;
	}

	.book:hover,
	.book:focus-visible {
		transform: translateY(-0.75rem);
		filter: brightness(1.15);
		z-index: 1;
	}

	.leaning {
		margin: 0 0.25rem 0 1.75rem;
		transform: rotate(-6deg);
		transform-origin: 0 100%;
	}

	.leaning:hover,
	.leaning:focus-visible {
		transform: rotate(-3deg) translateY(-0.75rem);
	}

	.current {
		transform: translateY(-1.25rem);
		box-shadow: 0 0 1.5rem 0.4rem rgb(255 190 90 / 70%);
		z-index: 1;
	}

	span {
		display: grid;
		flex: none;
		place-items: center;
		min-height: 3.5rem;
		padding: 0.25rem 0.15rem;
		border: 1px solid var(--brass);
		background: rgb(28 12 6 / 58%);
		color: #f0cf80;
		font-size: 1.1rem;
		line-height: 1.05;
		text-align: center;
		text-shadow: 0 1px 1px rgb(0 0 0 / 85%);
	}

	/* The emblem of the race, stamped below the name. */
	.book::after {
		content: '';
		flex: 0 1 2rem;
		margin: auto 0;
		background: var(--emblem) center / contain no-repeat;
	}

	@media (prefers-reduced-motion: reduce) {
		.book {
			transition: none;
		}
	}
</style>
