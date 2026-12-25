<script>
	let { character } = $props();

	let showQuotes = $state(false);

	const details = $derived(
		[
			['Birth', character.birth],
			['Death', character.death],
			['Race', character.race],
			['Realm', character.realm],
			['Gender', character.gender],
			['Hair', character.hair],
			['Height', character.height],
			['Spouse', character.spouse]
		].filter(([, value]) => value)
	);
</script>

<section class={['character', { expanded: showQuotes }]}>
	<h1>{character.name}</h1>
	<article id="character-info">
		{#each details as [label, value] (label)}
			<p class="label">{label}</p>
			<p>{value}</p>
		{/each}
	</article>
	{#if character.wikiUrl}
		<a id="wiki-link" href={character.wikiUrl} target="_blank" rel="external noreferrer">
			Character Wiki
		</a>
	{/if}
	{#if character.quotes.length}
		<button
			id="show-quotes"
			type="button"
			aria-expanded={showQuotes}
			onclick={() => (showQuotes = !showQuotes)}
		>
			{showQuotes ? 'Hide Quotes' : 'Show Quotes'}
		</button>
		{#if showQuotes}
			<article id="all-quotes">
				{#each character.quotes as quote (quote.id)}
					<div class="quote">
						<p>{quote.dialog}</p>
						<p>{quote.movie}</p>
					</div>
				{/each}
			</article>
		{/if}
	{/if}
</section>

<style>
	.character {
		display: flex;
		flex-direction: column;
		align-self: center;
		margin: 0.4rem;
		align-items: center;
		text-align: center;
		border-radius: 0.5rem;
		background-color: var(--color-card-bg);
		color: var(--color-bg-1);
		padding: 1rem;
		overflow-y: scroll;
		margin-top: 1.5rem;
		box-shadow:
			0px 10px 10px rgb(215 255 0 / 10%),
			0 4px 25px 0px rgb(0 0 0 / 12%),
			0 8px 10px -5px rgb(0 0 0 / 20%);
	}

	.expanded {
		align-self: auto;
	}

	h1 {
		background-color: var(--color-card-bg);
		color: var(--color-card-headline);
		border-radius: 0.25rem;
		margin-top: -2.5rem;
		position: absolute;
		padding-left: 1rem;
		padding-right: 1rem;
	}

	#character-info {
		display: grid;
		grid-template-columns: 25% 75%;
		width: 100%;
		margin: 1rem;
	}

	#character-info p {
		line-height: 0.1;
	}

	.label {
		color: var(--color-main);
		text-shadow:
			0px 16px 38px var(--color-light-accent),
			0px 4px 25px rgba(0, 0, 0, 0.12),
			0px 8px 10px rgba(0, 0, 0, 0.2);
	}

	.character > article {
		color: var(--color-dark-shade);
		background-color: var(--color-light-shade);
		border-radius: 0.5rem;
		box-shadow:
			0 16px 38px -12px rgb(0 0 0 / 56%),
			0 4px 25px 0px rgb(0 0 0 / 12%),
			0 8px 10px -5px rgb(0 0 0 / 20%);
	}

	.character a {
		grid-column: 1/3;
		color: var(--color-dark-accent);
		background-color: var(--color-dark-shade);
		padding: 0.25rem;
		border-radius: 0.25rem;
		box-shadow:
			0px 10px 10px rgb(215 255 0 / 10%),
			0 4px 25px 0px rgb(0 0 0 / 12%),
			0 8px 10px -5px rgb(0 0 0 / 20%);
	}

	.quote {
		display: grid;
		grid-template-columns: 70% 30%;
	}

	@media (max-width: 1024px) {
		.character {
			align-self: start;
			margin-top: 0.4rem;
			overflow-y: visible;
		}

		h1 {
			position: static;
			margin: 0;
			overflow-wrap: anywhere;
		}

		#character-info {
			grid-template-columns: minmax(5rem, 25%) minmax(0, 1fr);
			padding: 0.5rem 0;
		}

		#character-info p {
			line-height: 1.4;
			margin: 0.3rem 0.5rem;
			overflow-wrap: anywhere;
		}

		#wiki-link,
		#show-quotes {
			box-sizing: border-box;
			min-height: 2.5rem;
			padding: 0.5rem 1rem;
		}

		#show-quotes {
			margin: 0.75rem 0;
		}

		.quote {
			gap: 0.5rem;
			padding: 0 0.75rem;
		}
	}

	@media (max-width: 640px) {
		.character {
			align-self: stretch;
		}

		.quote {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}

		.quote p {
			margin: 0.4rem 0;
		}

		.quote p:last-child {
			font-style: italic;
		}
	}
</style>
