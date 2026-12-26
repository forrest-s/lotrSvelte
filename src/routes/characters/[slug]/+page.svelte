<script>
	import { resolve } from '$app/paths';
	import Book from '#lib/components/Book.svelte';
	import OpenBook from '#lib/components/OpenBook.svelte';
	import SearchSlip from '#lib/components/SearchSlip.svelte';

	let { data } = $props();

	/** Scrolls the shelf so that the open book is in the middle. */
	function centreOpenBook(shelf) {
		$effect(() => {
			const book = shelf.querySelector(`[data-id="${data.id}"]`);
			shelf.scrollLeft = book.offsetLeft - (shelf.clientWidth - book.offsetWidth) / 2;
		});
	}
</script>

<svelte:head>
	<title>{data.name} | The Library of Middle-earth</title>
	<meta name="description" content="{data.name}, a character of The Lord of the Rings." />
</svelte:head>

<div class="desk">
	<header>
		<a class="tag" href={resolve('/')}>Back to the library</a>
		<div class="search"><SearchSlip /></div>
	</header>

	{#key data.id}
		<OpenBook {data} />
	{/key}

	<nav aria-label="Nearby books">
		<ul {@attach centreOpenBook}>
			{#each data.shelf as book (book._id)}
				<li data-id={book._id}><Book {book} current={book._id === data.id} /></li>
			{/each}
		</ul>
	</nav>
</div>

<style>
	.desk {
		--shelf: 200px;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		overflow: hidden;
		background: url('../../../lib/textures/oak-across.webp');
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		width: min(74rem, 100% - 3rem);
		margin: 1.25rem auto;
	}

	.search {
		flex: 0 1 24rem;
	}

	nav {
		margin-top: 2.5rem;
	}

	nav ul {
		position: relative;
		display: flex;
		align-items: flex-end;
		overflow-x: auto;
		padding: 2rem 0 0;
		scrollbar-color: var(--brass) var(--dark);
		border-bottom: 1.25rem solid var(--dark);
		border-image: linear-gradient(#7d5330, #2a170b) 1;
	}

	nav li {
		flex: none;
		padding-right: 1px;
	}

	@media (max-width: 860px) {
		header {
			width: calc(100% - 1.25rem);
			margin: 0.75rem auto;
		}
	}

	@media (max-width: 480px) {
		header {
			flex-direction: column-reverse;
			align-items: stretch;
			gap: 0.6rem;
		}

		.search {
			flex: none;
		}
	}
</style>
