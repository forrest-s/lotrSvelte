<script>
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.error.message}</title>
</svelte:head>

<main class="parchment">
	<h1>{page.error.message}</h1>
	<p><a href={resolve('/')}>Go back to the library</a> to browse every book.</p>
</main>

<style>
	main {
		max-width: 36rem;
		margin: 15vh auto;
		padding: 2.5rem;
		text-align: center;
	}

	h1 {
		margin-bottom: 1rem;
	}
</style>
