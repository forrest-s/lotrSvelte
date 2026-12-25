<script>
	import Header from '#lib/components/Header.svelte';
	import '../styles.css';

	let { children } = $props();
</script>

<Header />

{@render children()}

<footer>
	<p>Sourced from <a href="https://the-one-api.dev/">The-One-Api</a></p>
</footer>

<style>
	footer {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		padding: 12px;
		grid-area: 2/2/3/3;
	}

	footer a {
		font-weight: bold;
	}

	@media (min-width: 480px) {
		footer {
			padding: 12px 0;
		}
	}

	@media (max-width: 1024px) {
		footer {
			grid-area: 3/1/4/2;
		}
	}
</style>
