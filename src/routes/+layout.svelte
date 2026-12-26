<script>
	import '../styles.css';

	let { children } = $props();
</script>

{@render children()}

<footer>
	<p>
		Characters and quotes from <a href="https://the-one-api.dev/">The One API</a>.
		<a href="https://github.com/forrest-s/lotrSvelte">See the code on GitHub</a>.
	</p>
</footer>

<style>
	footer {
		padding: 1.25rem;
		background: var(--dark);
		text-align: center;
		font-size: 1.1rem;
	}
</style>
